import Dashboard from "./(dashboard)/page";
import Header from "./components/Header/Header";
export default function Home() {
  return (
    <div className="flex min-h-screen flex-1 flex-col items-center bg-background font-sans text-foreground">
      <Header />
      <main className="flex w-full max-w-[1560px] flex-1 flex-col bg-background sm:items-start">
        <Dashboard />
      </main>
    </div>
  );
}
