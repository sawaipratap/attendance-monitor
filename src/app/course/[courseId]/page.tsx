'use client'

import { ProtectedRoute } from '@/components/ProtectedRoute'
import { CourseDetailsScreen } from '@/screens/CourseDetailsScreen'

export default function CoursePage({ params }: { params: { courseId: string } }) {
  return (
    <ProtectedRoute>
      <CourseDetailsScreen courseId={params.courseId} />
    </ProtectedRoute>
  )
}
