package com.airforceacademyready.app.data

import android.content.Context
import android.content.SharedPreferences
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import java.time.LocalDate

/**
 * Checklist progress and profile, saved on the device (and in Android's
 * automatic backup). Every property is Compose state, so screens update as
 * soon as anything is checked.
 */
class AppState(
    context: Context,
    private val clock: () -> LocalDate = { LocalDate.now() },
) {
    private val prefs: SharedPreferences =
        context.getSharedPreferences("afa_ready", Context.MODE_PRIVATE)

    /** Milestone id to the day (epoch day) it was checked off. */
    private var doneOn: Map<String, Long> by mutableStateOf(loadDone())

    var cadetName: String by mutableStateOf(prefs.getString(KEY_NAME, "").orEmpty())
        private set

    // The grade the user picked and the school year they picked it in. The
    // current grade moves up by one every August from there.
    private var baseGrade: Int by mutableIntStateOf(prefs.getInt(KEY_BASE_GRADE, Roadmap.FIRST_GRADE))
    private var baseYear: Int by mutableIntStateOf(
        prefs.getInt(KEY_BASE_YEAR, Timeline.schoolYearStart(clock())),
    )

    init {
        if (!prefs.contains(KEY_BASE_YEAR)) {
            prefs.edit().putInt(KEY_BASE_GRADE, baseGrade).putInt(KEY_BASE_YEAR, baseYear).apply()
        }
    }

    val today: LocalDate get() = clock()

    val currentGrade: Int get() = baseGrade + (Timeline.schoolYearStart(today) - baseYear)

    val plan: Timeline.Plan get() = Timeline.Plan(currentGrade, Timeline.schoolYearStart(today))

    val completedCount: Int get() = doneOn.keys.count { Roadmap.milestone(it) != null }

    val totalCount: Int get() = Roadmap.all.size

    fun isDone(m: Milestone): Boolean = m.id in doneOn

    fun completedOn(m: Milestone): LocalDate? = doneOn[m.id]?.let(LocalDate::ofEpochDay)

    /** The first unchecked target on the whole roadmap: where to go next. */
    val nextTarget: Milestone? get() = Roadmap.all.firstOrNull { it.id !in doneOn }

    /** The first unchecked target in one category. */
    fun nextTarget(category: Category): Milestone? =
        Roadmap.all.firstOrNull { it.category == category && it.id !in doneOn }

    /** The unchecked targets that come after [nextTarget]. */
    fun upcoming(count: Int): List<Milestone> =
        Roadmap.all.asSequence().filter { it.id !in doneOn }.drop(1).take(count).toList()

    fun done(phase: Phase): Int = phase.milestones.count { it.id in doneOn }

    fun done(category: Category): Int = Roadmap.all.count { it.category == category && it.id in doneOn }

    fun isComplete(phase: Phase): Boolean = phase.milestones.all { it.id in doneOn }

    fun setDone(m: Milestone, done: Boolean) {
        if (done == isDone(m)) return
        doneOn = if (done) doneOn + (m.id to today.toEpochDay()) else doneOn - m.id
        prefs.edit().putStringSet(KEY_DONE, doneOn.map { (id, day) -> "$id|$day" }.toSet()).apply()
    }

    fun updateProfile(name: String, grade: Int) {
        cadetName = name.trim()
        baseGrade = grade.coerceIn(Roadmap.FIRST_GRADE, Roadmap.LAST_GRADE)
        baseYear = Timeline.schoolYearStart(today)
        prefs.edit()
            .putString(KEY_NAME, cadetName)
            .putInt(KEY_BASE_GRADE, baseGrade)
            .putInt(KEY_BASE_YEAR, baseYear)
            .apply()
    }

    fun resetProgress() {
        doneOn = emptyMap()
        prefs.edit().remove(KEY_DONE).apply()
    }

    private fun loadDone(): Map<String, Long> =
        prefs.getStringSet(KEY_DONE, emptySet()).orEmpty().mapNotNull { entry ->
            val id = entry.substringBefore('|')
            val day = entry.substringAfter('|', "").toLongOrNull() ?: return@mapNotNull null
            id to day
        }.toMap()

    private companion object {
        const val KEY_DONE = "done"
        const val KEY_NAME = "cadet_name"
        const val KEY_BASE_GRADE = "base_grade"
        const val KEY_BASE_YEAR = "base_year"
    }
}
