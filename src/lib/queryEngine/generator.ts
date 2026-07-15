import type { GroupNode, QueryNode, QueryTree, RuleNode } from "./types";

// Format a scalar value for SQL — numbers unquoted, booleans as 1/0, everything else single-quoted
function formatValue(value: unknown): string {
  if (typeof value === "number") return String(value);
  if (typeof value === "boolean") return value ? "1" : "0";
  return `'${value}'`;
}

// True when the operator requires a non-empty value to be valid
function needsValue(operator: string): boolean {
  return !["isNull", "isNotNull"].includes(operator);
}

// True when a rule has enough data to be included in output
function isRuleComplete(rule: RuleNode): boolean {
  if (!rule.field) return false;
  if (
    needsValue(rule.operator) &&
    (rule.value === "" || rule.value === null || rule.value === undefined)
  )
    return false;
  return true;
}

// SQL generator

function ruleToSQL(rule: RuleNode): string {
  if (!isRuleComplete(rule)) return "";
  const { field, operator, value, valueTo } = rule;

  switch (operator) {
    case "equals":
      return `${field} = ${formatValue(value)}`;
    case "notEquals":
      return `${field} != ${formatValue(value)}`;
    case "contains":
      return `${field} LIKE '%${value}%'`;
    case "startsWith":
      return `${field} LIKE '${value}%'`;
    case "greaterThan":
      return `${field} > ${formatValue(value)}`;
    case "lessThan":
      return `${field} < ${formatValue(value)}`;
    case "between":
      return `${field} BETWEEN ${formatValue(value)} AND ${formatValue(valueTo)}`;
    case "inArray": {
      const items = (Array.isArray(value) ? value : [value])
        .map(formatValue)
        .join(", ");
      return `${field} IN (${items})`;
    }
    case "regex":
      return `${field} REGEXP '${value}'`;
    case "isNull":
      return `${field} IS NULL`;
    case "isNotNull":
      return `${field} IS NOT NULL`;
    case "before":
      return `${field} < '${value}'`;
    case "after":
      return `${field} > '${value}'`;
    default:
      return "";
  }
}

function nodeToSQL(node: QueryNode, depth: number): string {
  if (node.type === "rule") return ruleToSQL(node);
  return groupToSQL(node, depth);
}

function groupToSQL(group: GroupNode, depth: number): string {
  const parts = group.children
    .map((child) => nodeToSQL(child, depth + 1))
    .filter(Boolean);
  if (parts.length === 0) return "";
  const joined = parts.join(` ${group.logic} `);
  // Wrap nested groups in parentheses so precedence is unambiguous
  return depth > 0 ? `(${joined})` : joined;
}

export function generateSQL(tree: QueryTree, tableName = "records"): string {
  const where = groupToSQL(tree, 0);
  if (!where) return `SELECT * FROM ${tableName}`;
  return `SELECT * FROM ${tableName} WHERE ${where}`;
}

// MongoDB filter generator

function ruleToMongo(rule: RuleNode): object | null {
  if (!isRuleComplete(rule)) return null;
  const { field, operator, value, valueTo } = rule;

  switch (operator) {
    case "equals":
      return { [field]: value };
    case "notEquals":
      return { [field]: { $ne: value } };
    case "contains":
      return { [field]: { $regex: value, $options: "i" } };
    case "startsWith":
      return { [field]: { $regex: `^${value}`, $options: "i" } };
    case "greaterThan":
      return { [field]: { $gt: value } };
    case "lessThan":
      return { [field]: { $lt: value } };
    case "between":
      return { [field]: { $gte: value, $lte: valueTo } };
    case "inArray":
      return { [field]: { $in: Array.isArray(value) ? value : [value] } };
    case "regex":
      return { [field]: { $regex: value } };
    case "isNull":
      return { [field]: null };
    case "isNotNull":
      return { [field]: { $ne: null } };
    case "before":
      return { [field]: { $lt: value } };
    case "after":
      return { [field]: { $gt: value } };
    default:
      return null;
  }
}

function nodeToMongo(node: QueryNode): object | null {
  if (node.type === "rule") return ruleToMongo(node);
  return groupToMongo(node);
}

function groupToMongo(group: GroupNode): object | null {
  const children = group.children
    .map(nodeToMongo)
    .filter((c): c is object => c !== null);
  if (children.length === 0) return null;
  // Unwrap single-child groups — no $and/$or wrapper needed
  if (children.length === 1) return children[0];
  const op = group.logic === "AND" ? "$and" : "$or";
  return { [op]: children };
}

export function generateMongo(tree: QueryTree): object {
  return groupToMongo(tree) ?? {};
}

// JSON filter generator — flat, human-readable; useful for display/debug

function ruleToJSONFilter(rule: RuleNode): object | null {
  if (!isRuleComplete(rule)) return null;
  return { [rule.field]: { op: rule.operator, value: rule.value } };
}

function nodeToJSONFilter(node: QueryNode): object | null {
  if (node.type === "rule") return ruleToJSONFilter(node);
  return groupToJSONFilter(node);
}

function groupToJSONFilter(group: GroupNode): object | null {
  const conditions = group.children
    .map(nodeToJSONFilter)
    .filter((c): c is object => c !== null);
  if (conditions.length === 0) return null;
  return { $logic: group.logic, conditions };
}

export function generateJSONFilter(tree: QueryTree): object {
  return groupToJSONFilter(tree) ?? {};
}
