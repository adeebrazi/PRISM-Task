import TaskDashboard from "@/components/task-dashboard";
import { AuthGate } from "@/components/auth-gate";
import { BottomNav } from "@/components/bottom-nav";
import { UserNav } from '@/components/user-nav';

export default function Home() {
  return (
    <AuthGate>
      <div className="flex-1 flex flex-col h-full">
        <header className="container mx-auto px-4 md:px-8 pt-8 pb-4">
            <div className="flex items-center justify-between space-y-2">
                <div>
                <h2 className="text-3xl font-bold tracking-tight">PRISM Task</h2>
                <p className="text-muted-foreground">
                    Here's a list of your tasks.
                </p>
                </div>
                <div className="flex items-center space-x-2">
                    <UserNav />
                </div>
            </div>
        </header>
        <main className="flex-1 px-4 md:px-8">
            <TaskDashboard />
        </main>
      </div>
      <div className="md:hidden">
        <BottomNav />
      </div>
    </AuthGate>
  );
}
