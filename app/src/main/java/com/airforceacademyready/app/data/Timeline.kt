package com.airforceacademyready.app.data

import java.time.LocalDate
import java.time.Period
import java.time.format.DateTimeFormatter
import java.util.Locale

/** Dates on the way to the Academy, worked out from the student's grade. */
object Timeline {

    /** A new school year (and grade) starts on August 1. */
    private const val SCHOOL_YEAR_START_MONTH = 8

    private val dateFormat: DateTimeFormatter = DateTimeFormatter.ofPattern("MMM d, yyyy", Locale.US)

    /** The calendar year in which the school year containing [date] began. */
    fun schoolYearStart(date: LocalDate): Int =
        if (date.monthValue >= SCHOOL_YEAR_START_MONTH) date.year else date.year - 1

    fun format(date: LocalDate): String = date.format(dateFormat)

    fun gradeLabel(grade: Int): String = if (grade > Roadmap.LAST_GRADE) "Graduated" else "${grade}th Grade"

    /** "5 yrs 2 mos", "3 mos", "12 days". Empty when [to] is not after [from]. */
    fun countdown(from: LocalDate, to: LocalDate): String {
        if (!to.isAfter(from)) return ""
        val p = Period.between(from, to)
        val parts = buildList {
            if (p.years > 0) add("${p.years} yr" + if (p.years > 1) "s" else "")
            if (p.months > 0) add("${p.months} mo" + if (p.months > 1) "s" else "")
            if (isEmpty()) add("${p.days} day" + if (p.days != 1) "s" else "")
        }
        return parts.joinToString(" ")
    }

    /** The plan for a student in [grade] during the school year that began in [schoolYearStart]. */
    data class Plan(val grade: Int, val schoolYearStart: Int) {
        val highSchoolGraduationYear: Int = schoolYearStart + (Roadmap.LAST_GRADE - grade) + 1
        val academyClassYear: Int = highSchoolGraduationYear + 4

        /** The Pre-Candidate Questionnaire opens March 1 of junior year... */
        val applicationOpens: LocalDate = LocalDate.of(highSchoolGraduationYear - 1, 3, 1)

        /** ...and closes December 31 of senior year. */
        val questionnaireCloses: LocalDate = LocalDate.of(highSchoolGraduationYear - 1, 12, 31)

        /** "2026–27" for the school year in which the student is in [forGrade]. */
        fun schoolYearLabel(forGrade: Int): String {
            val start = schoolYearStart + (forGrade - grade)
            return "$start–${((start + 1) % 100).toString().padStart(2, '0')}"
        }
    }
}
