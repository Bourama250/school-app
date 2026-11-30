import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth";

const stats = [
  {
    title: "Total Students",
    value: "1,248",
    description: "+12% from last term",
    icon: "👨‍🎓",
  },
  {
    title: "Total Teachers",
    value: "84",
    description: "+4 new faculty members",
    icon: "👩‍🏫",
  },
  {
    title: "Total Classes",
    value: "42",
    description: "Across all departments",
    icon: "📚",
  },
  {
    title: "Active Courses",
    value: "68",
    description: "Ongoing this semester",
    icon: "🎓",
  },
];

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (user?.role === "STUDENT") {
    return (
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
          Welcome, {user.name || "student"}
        </h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          Your student account is ready. Contact your school if you need access to additional services.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
          Dashboard
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Welcome back! Here is an overview of your school metrics.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-500 dark:text-gray-400">
                {stat.title}
              </CardTitle>
              <span className="text-xl" aria-hidden="true">
                {stat.icon}
              </span>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {stat.value}
              </div>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                {stat.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
