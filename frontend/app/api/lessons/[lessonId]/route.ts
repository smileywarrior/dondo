import { NextRequest, NextResponse } from "next/server";
import { ref, get } from "firebase/database";
import { database } from "@/lib/firebase";

export const GET = async (
  request: NextRequest,
  { params }: { params: { lessonId: number | string } }
) => {
  try {
    const lessonId = String(params.lessonId);
    console.log("📚 Fetching lesson:", lessonId);

    const lessonRef = ref(database, `lessons/${lessonId}`);
    const snapshot = await get(lessonRef);

    if (!snapshot.exists()) {
      console.log("❌ Lesson not found:", lessonId);
      return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
    }

    const lessonData = snapshot.val();

    // ENRICH DATA FOR NOTION: Get Unit and Course names if missing
    if (!lessonData.unitName || !lessonData.courseName) {
      console.log("🔄 Enriching lesson data with Unit and Course names...");
      try {
        const unitRef = ref(database, `units/${lessonData.unitId}`);
        const unitSnap = await get(unitRef);

        if (unitSnap.exists()) {
          const unitData = unitSnap.val();
          lessonData.unitName = unitData.title;

          const courseRef = ref(database, `courses/${unitData.courseId}`);
          const courseSnap = await get(courseRef);

          if (courseSnap.exists()) {
            lessonData.courseName = courseSnap.val().title;
          }
        }
      } catch (enrichError) {
        console.warn("⚠️ Failed to enrich lesson data:", enrichError);
      }
    }

    console.log("✅ Final Lesson data:", lessonData);

    return NextResponse.json(lessonData);
  } catch (error) {
    console.error("❌ Error fetching lesson:", error);
    return NextResponse.json({ error: "Failed to fetch lesson" }, { status: 500 });
  }
};
