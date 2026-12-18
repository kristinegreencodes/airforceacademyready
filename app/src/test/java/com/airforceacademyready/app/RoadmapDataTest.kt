package com.airforceacademyready.app

import com.airforceacademyready.app.data.Category
import com.airforceacademyready.app.data.Library
import com.airforceacademyready.app.data.Roadmap
import com.airforceacademyready.app.data.Timeline
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test
import java.time.LocalDate

class RoadmapDataTest {

    @Test
    fun milestoneIdsAreUnique() {
        val ids = Roadmap.all.map { it.id }
        assertEquals(ids.size, ids.toSet().size)
    }

    @Test
    fun everyGradeFromSixToTwelveHasAPhase() {
        assertEquals((6..12).toList(), Roadmap.phases.map { it.grade })
        Roadmap.phases.forEach { assertTrue("grade ${it.grade} is empty", it.milestones.isNotEmpty()) }
    }

    @Test
    fun everyCategoryHasTargetsAndResources() {
        Category.entries.forEach { c ->
            assertTrue("$c has no targets", Roadmap.inCategory(c).isNotEmpty())
            assertTrue("$c has no resources", Library.all.any { it.category == c })
        }
    }

    @Test
    fun libraryLinksPointToRealTargetsAndResources() {
        Library.milestoneLinks.forEach { (milestoneId, resourceIds) ->
            assertTrue("unknown target $milestoneId", Roadmap.milestone(milestoneId) != null)
            resourceIds.forEach { assertTrue("unknown resource $it", Library.resource(it) != null) }
        }
        val resourceIds = Library.all.map { it.id }
        assertEquals(resourceIds.size, resourceIds.toSet().size)
        Library.all.forEach { assertTrue("${it.id} is not https", it.url.startsWith("https://")) }
    }

    @Test
    fun sixthGraderInDecember2026IsAimingForClassOf2037() {
        val today = LocalDate.of(2026, 12, 18)
        val plan = Timeline.Plan(6, Timeline.schoolYearStart(today))
        assertEquals(2026, plan.schoolYearStart)
        assertEquals(2033, plan.highSchoolGraduationYear)
        assertEquals(2037, plan.academyClassYear)
        assertEquals(LocalDate.of(2032, 3, 1), plan.applicationOpens)
        assertEquals(LocalDate.of(2032, 12, 31), plan.questionnaireCloses)
        assertEquals("2026–27", plan.schoolYearLabel(6))
        assertEquals("2031–32", plan.schoolYearLabel(11))
        assertEquals("5 yrs 2 mos", Timeline.countdown(today, plan.applicationOpens))
    }

    @Test
    fun schoolYearTurnsOverInAugust() {
        assertEquals(2026, Timeline.schoolYearStart(LocalDate.of(2027, 7, 31)))
        assertEquals(2027, Timeline.schoolYearStart(LocalDate.of(2027, 8, 1)))
    }
}
