import type {
  GroupNode,
  QueryNode,
  QueryTree,
  RuleNode,
  SchemaDefinition,
  ValidationError,
} from "./types";
import { OPERATOR_MAP } from "@/lib/utils/operators";

const NO_VALUE_OPERATORS = new Set(["isNull", "isNotNull"]);

function isRuleComplete(rule: RuleNode): boolean {
  if (!rule.field) return false;
  if (
    !NO_VALUE_OPERATORS.has(rule.operator) &&
    (rule.value === "" || rule.value === null || rule.value === undefined)
  )
    return false;
  return true;
}

function validateRule(
  rule: RuleNode,
  schema: SchemaDefinition,
): ValidationError[] {
  const errors: ValidationError[] = [];
  const { id, field, operator, value, valueTo } = rule;

  if (!field) {
    errors.push({ nodeId: id, message: "Please select a field" });
    return errors;
  }

  if (!(field in schema)) {
    errors.push({ nodeId: id, message: `Unknown field: ${field}` });
    return errors;
  }

  if (
    !NO_VALUE_OPERATORS.has(operator) &&
    (value === "" || value === null || value === undefined)
  ) {
    errors.push({ nodeId: id, message: "Please enter a value" });
  }

  if (
    operator === "between" &&
    (valueTo === "" || valueTo === null || valueTo === undefined)
  ) {
    errors.push({ nodeId: id, message: "Between requires two values" });
  }

  if (
    operator === "regex" &&
    value !== "" &&
    value !== null &&
    value !== undefined
  ) {
    try {
      new RegExp(String(value));
    } catch {
      errors.push({ nodeId: id, message: "Invalid regular expression" });
    }
  }

  const fieldType = schema[field].type;
  const allowedOperators = OPERATOR_MAP[fieldType];
  if (!allowedOperators.includes(operator)) {
    errors.push({
      nodeId: id,
      message: `Operator "${operator}" is not valid for field type "${fieldType}"`,
    });
  }

  return errors;
}

function validateGroup(
  group: GroupNode,
  schema: SchemaDefinition,
): ValidationError[] {
  const errors: ValidationError[] = [];

  const hasValidChild = group.children.some(
    (child) => child.type === "group" || isRuleComplete(child as RuleNode),
  );

  if (group.children.length === 0 || !hasValidChild) {
    errors.push({
      nodeId: group.id,
      message: "Group must contain at least one valid condition",
    });
  }

  for (const child of group.children) {
    errors.push(...validateNode(child, schema));
  }

  return errors;
}

function validateNode(
  node: QueryNode,
  schema: SchemaDefinition,
): ValidationError[] {
  if (node.type === "rule") return validateRule(node, schema);
  return validateGroup(node, schema);
}

function dedup(errors: ValidationError[]): ValidationError[] {
  const seen = new Set<string>();
  return errors.filter(({ nodeId, message }) => {
    const key = `${nodeId}::${message}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function validateTree(
  tree: QueryTree,
  schema: SchemaDefinition,
): ValidationError[] {
  return dedup(validateGroup(tree, schema));
}
