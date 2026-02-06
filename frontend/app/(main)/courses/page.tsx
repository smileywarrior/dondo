import { getCourses, getUserProgress } from "@/db/queries-firebase";
import { List } from "./list";

const CoursesPage = async () => {
  const coursesData = getCourses();
  const userProgressData = getUserProgress();

  const [
    courses,
    userProgress,
  ] = await Promise.all([
    coursesData,
    userProgressData,
  ]);

  // Fallback to mock courses if database is empty? 
  // The previous implementation used mock data hardcoded in the file.
  // Ideally we should use database courses. 
  // If the database returns empty, we might want to seed it or just show nothing.
  // For now, let's assume we want to use the database courses.
  // If we want to keep the "I YEAR" hardcoded mock courses if DB is empty, we can add them here.

  return (
    <div className="mx-auto h-full max-w-[912px] px-3">
      <h1
        className="text-2xl font-bold text-white"
      >
        I YEAR
      </h1>

      <List courses={courses} activeCourseId={userProgress?.activeCourseId} />
    </div>
  );
};

export default CoursesPage;
