package com.airforceacademyready.app

import android.graphics.Bitmap
import android.graphics.Canvas
import androidx.activity.ComponentActivity
import androidx.compose.ui.test.assertIsDisplayed
import androidx.compose.ui.test.assertTextEquals
import androidx.compose.ui.test.hasAnyAncestor
import androidx.compose.ui.test.hasTestTag
import androidx.compose.ui.test.hasText
import androidx.compose.ui.test.isToggleable
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.onNodeWithText
import androidx.compose.ui.test.performClick
import com.airforceacademyready.app.data.AppState
import com.airforceacademyready.app.data.Category
import com.airforceacademyready.app.data.Roadmap
import com.airforceacademyready.app.ui.AppRoot
import com.airforceacademyready.app.ui.theme.AfaReadyTheme
import org.junit.Assert.assertEquals
import org.junit.Before
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.RuntimeEnvironment
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode
import org.robolectric.shadows.ShadowDialog
import java.io.File
import java.time.LocalDate

@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(sdk = [34], qualifiers = "w411dp-h891dp-xhdpi")
class AppFlowTest {

    @get:Rule
    val compose = createAndroidComposeRule<ComponentActivity>()

    private lateinit var state: AppState

    @Before
    fun setUp() {
        state = AppState(RuntimeEnvironment.getApplication()) { LocalDate.of(2026, 12, 18) }
        compose.setContent { AfaReadyTheme { AppRoot(state) } }
    }

    @Test
    fun markCompleteOnMissionLeadsToTheNextTarget() {
        compose.onNodeWithTag("next_target_title").assertTextEquals("Build a nightly study routine")
        shot("01_mission")
        compose.onNodeWithTag("mark_complete").performClick()
        compose.waitForIdle()
        assertEquals("g6_acad_math", state.nextTarget?.id)
        compose.onNodeWithTag("next_target_title").assertTextEquals("Master 6th-grade math")
        compose.onNodeWithText("✓ Nice work! Next target unlocked.").assertIsDisplayed()
        shot("02_mission_after_complete")
    }

    @Test
    fun checkingTheTargetOnTheRoadmapScrollsToTheNextOne() {
        compose.onNodeWithTag("tab_ROADMAP").performClick()
        compose.waitForIdle()
        shot("03_roadmap")
        checkbox("g6_acad_routine").performClick()
        compose.mainClock.advanceTimeBy(1200)
        compose.waitForIdle()
        assertEquals("g6_acad_math", state.nextTarget?.id)
        compose.onNode(hasText("NEXT TARGET") and hasAnyAncestor(hasTestTag("row_g6_acad_math"))).assertIsDisplayed()
        compose.onNodeWithText("✓ Target complete! Next: Master 6th-grade math").assertIsDisplayed()
        shot("04_roadmap_after_check")
    }

    @Test
    fun finishingAGradeShowsThePhaseCompleteCelebration() {
        val sixth = Roadmap.phase(6).milestones
        sixth.dropLast(1).forEach { state.setDone(it, true) }
        compose.waitForIdle()
        compose.onNodeWithTag("next_target_title").assertTextEquals(sixth.last().title)
        compose.onNodeWithTag("mark_complete").performClick()
        compose.waitForIdle()
        compose.onNodeWithText("Phase Complete!").assertIsDisplayed()
        shot("05_phase_complete")
        compose.onNodeWithText("Go to next target").performClick()
        compose.waitForIdle()
        assertEquals(7, state.nextTarget?.grade)
    }

    @Test
    fun categoryChecklistLeadsToTheNextTargetInThatCategory() {
        compose.onNodeWithTag("tab_CATEGORIES").performClick()
        compose.waitForIdle()
        shot("06_categories")
        compose.onNodeWithTag("category_${Category.FITNESS.name}").performClick()
        compose.waitForIdle()
        checkbox("g6_fit_active").performClick()
        compose.mainClock.advanceTimeBy(1200)
        compose.waitForIdle()
        assertEquals("g6_fit_sport", state.nextTarget(Category.FITNESS)?.id)
        compose.onNode(hasText("NEXT TARGET") and hasAnyAncestor(hasTestTag("row_g6_fit_sport"))).assertIsDisplayed()
        shot("07_category_fitness")
    }

    @Test
    fun libraryAndSettingsOpen() {
        compose.onNodeWithTag("tab_LIBRARY").performClick()
        compose.waitForIdle()
        compose.onNodeWithText("Khan Academy: 6th Grade Math").assertIsDisplayed()
        shot("08_library")
        compose.onNodeWithTag("filter_BOOK").performClick()
        compose.waitForIdle()
        shot("09_library_books")
        compose.onNodeWithTag("tab_MISSION").performClick()
        compose.onNodeWithTag("open_settings").performClick()
        compose.waitForIdle()
        shot("10_settings")
    }

    private fun checkbox(milestoneId: String) =
        compose.onNode(isToggleable() and hasAnyAncestor(hasTestTag("row_$milestoneId")))

    /** Draws the app window (and any open dialog over a dim) into a PNG for review. */
    private fun shot(name: String) {
        compose.waitForIdle()
        val decor = compose.activity.window.decorView
        val bitmap = Bitmap.createBitmap(decor.width, decor.height, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bitmap)
        decor.draw(canvas)
        ShadowDialog.getLatestDialog()?.takeIf { it.isShowing }?.window?.decorView?.let { dialog ->
            canvas.drawColor(0x99000000.toInt())
            canvas.save()
            canvas.translate((decor.width - dialog.width) / 2f, (decor.height - dialog.height) / 2f)
            dialog.draw(canvas)
            canvas.restore()
        }
        val dir = File("build/screenshots").apply { mkdirs() }
        File(dir, "$name.png").outputStream().use { bitmap.compress(Bitmap.CompressFormat.PNG, 100, it) }
    }
}
