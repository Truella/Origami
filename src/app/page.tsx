export default function Home() {
  return (
    <div className="min-h-screen bg-forge-void flex items-center justify-center p-12">
      <div className="flex flex-col gap-8 max-w-xl w-full">
        <h1 className="text-4xl font-semibold text-forge-white">
          Origami Query Builder
        </h1>
        <p className="text-lg text-forge-silver leading-relaxed">
          Build complex database queries visually. Filter, group, and combine
          conditions with an intuitive drag-and-drop interface.
        </p>
        <code className="block rounded-lg bg-forge-steel p-4 text-forge-ember text-sm">
          {"SELECT * FROM users WHERE age > 18 AND status = 'active'"}
        </code>
      </div>
    </div>
  );
}
