package com.airforceacademyready.app.ui

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.LibraryBooks
import androidx.compose.material.icons.filled.EmojiEvents
import androidx.compose.material.icons.filled.GridView
import androidx.compose.material.icons.filled.MilitaryTech
import androidx.compose.material.icons.filled.Route
import androidx.compose.material.icons.filled.TrackChanges
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarDuration
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.SnackbarResult
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.style.TextAlign
import com.airforceacademyready.app.data.AppState
import com.airforceacademyready.app.data.Category
import com.airforceacademyready.app.data.Milestone
import com.airforceacademyready.app.data.Phase
import com.airforceacademyready.app.data.Roadmap
import com.airforceacademyready.app.data.Timeline
import com.airforceacademyready.app.ui.theme.AirForceBlue
import com.airforceacademyready.app.ui.theme.GoldText
import kotlinx.coroutines.launch

enum class Tab(val label: String, val icon: ImageVector) {
    MISSION("Mission", Icons.Filled.TrackChanges),
    ROADMAP("Roadmap", Icons.Filled.Route),
    CATEGORIES("Categories", Icons.Filled.GridView),
    LIBRARY("Library", Icons.AutoMirrored.Filled.LibraryBooks),
}

/** A celebration shown when a whole grade (or the whole roadmap) is finished. */
private data class Celebration(val phase: Phase?, val next: Milestone?)

@Composable
fun AppRoot(state: AppState) {
    var tab by rememberSaveable { mutableStateOf(Tab.MISSION) }
    var openCategoryName by rememberSaveable { mutableStateOf<String?>(null) }
    var showSettings by rememberSaveable { mutableStateOf(false) }
    // A target the visible checklist should scroll to and flash.
    var focusId by remember { mutableStateOf<String?>(null) }
    var celebration by remember { mutableStateOf<Celebration?>(null) }
    val snackbar = remember { SnackbarHostState() }
    val scope = rememberCoroutineScope()
    val openCategory = openCategoryName?.let { Category.valueOf(it) }

    BackHandler(enabled = showSettings || openCategory != null || tab != Tab.MISSION) {
        when {
            showSettings -> showSettings = false
            openCategory != null -> openCategoryName = null
            else -> tab = Tab.MISSION
        }
    }

    fun snack(message: String, action: String?, onAction: () -> Unit = {}) {
        scope.launch {
            snackbar.currentSnackbarData?.dismiss()
            val result = snackbar.showSnackbar(
                message = message,
                actionLabel = action,
                withDismissAction = action == null,
                duration = SnackbarDuration.Short,
            )
            if (result == SnackbarResult.ActionPerformed) onAction()
        }
    }

    fun showOnRoadmap(m: Milestone) {
        showSettings = false
        openCategoryName = null
        tab = Tab.ROADMAP
        focusId = m.id
    }

    /**
     * Checks a target off (or back on) from a checklist. Checking off the
     * current target leads straight to the next one; checking off something
     * out of order offers a button to jump to the real next target.
     */
    fun onCheck(m: Milestone, checked: Boolean, within: Category?) {
        if (!checked) {
            state.setDone(m, false)
            return
        }
        val targetBefore = if (within == null) state.nextTarget else state.nextTarget(within)
        state.setDone(m, true)
        val next = if (within == null) state.nextTarget else state.nextTarget(within)
        val phase = Roadmap.phase(m.grade)
        when {
            state.nextTarget == null -> celebration = Celebration(null, null)
            state.isComplete(phase) -> celebration = Celebration(phase, next)
            next == null -> snack("✓ Every ${within?.shortTitle} target is complete!", null)
            targetBefore?.id == m.id -> {
                focusId = next.id
                snack("✓ Target complete! Next: ${next.title}", "Undo") {
                    state.setDone(m, false)
                    focusId = m.id
                }
            }
            else -> snack("✓ Checked off. Next target: ${next.title}", "Go") { focusId = next.id }
        }
    }

    /** "Mark complete" on the Mission screen's Next Target card. */
    fun onCompleteFromMission(m: Milestone) {
        state.setDone(m, true)
        val phase = Roadmap.phase(m.grade)
        val next = state.nextTarget
        when {
            next == null -> celebration = Celebration(null, null)
            state.isComplete(phase) -> celebration = Celebration(phase, next)
            else -> snack("✓ Nice work! Next target unlocked.", "Undo") { state.setDone(m, false) }
        }
    }

    Scaffold(
        snackbarHost = { SnackbarHost(snackbar) },
        bottomBar = {
            NavigationBar(containerColor = MaterialTheme.colorScheme.surface) {
                Tab.entries.forEach { t ->
                    NavigationBarItem(
                        selected = tab == t && !showSettings,
                        onClick = {
                            showSettings = false
                            if (t == Tab.CATEGORIES && tab == Tab.CATEGORIES) openCategoryName = null
                            tab = t
                        },
                        icon = { Icon(t.icon, contentDescription = null) },
                        label = { Text(t.label) },
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = AirForceBlue,
                            selectedTextColor = AirForceBlue,
                            indicatorColor = MaterialTheme.colorScheme.primaryContainer,
                        ),
                        modifier = Modifier.testTag("tab_${t.name}"),
                    )
                }
            }
        },
    ) { padding ->
        Box(Modifier.fillMaxSize().padding(bottom = padding.calculateBottomPadding())) {
            when {
                showSettings -> SettingsScreen(state, onBack = { showSettings = false })
                tab == Tab.MISSION -> MissionScreen(
                    state = state,
                    onComplete = ::onCompleteFromMission,
                    onShowOnRoadmap = ::showOnRoadmap,
                    onOpenCategory = { openCategoryName = it.name; tab = Tab.CATEGORIES },
                    onOpenSettings = { showSettings = true },
                )
                tab == Tab.ROADMAP -> RoadmapScreen(
                    state = state,
                    focusId = focusId,
                    onFocusHandled = { focusId = null },
                    onCheck = { m, checked -> onCheck(m, checked, null) },
                )
                tab == Tab.CATEGORIES && openCategory != null -> CategoryDetailScreen(
                    state = state,
                    category = openCategory,
                    focusId = focusId,
                    onFocusHandled = { focusId = null },
                    onCheck = { m, checked -> onCheck(m, checked, openCategory) },
                    onBack = { openCategoryName = null },
                )
                tab == Tab.CATEGORIES -> CategoriesScreen(state, onOpen = { openCategoryName = it.name })
                else -> LibraryScreen()
            }
        }
    }

    celebration?.let { c ->
        AlertDialog(
            onDismissRequest = { celebration = null },
            icon = {
                Icon(
                    if (c.phase == null) Icons.Filled.EmojiEvents else Icons.Filled.MilitaryTech,
                    contentDescription = null,
                    tint = GoldText,
                )
            },
            title = {
                Text(
                    if (c.phase == null) "Mission Accomplished!" else "Phase Complete!",
                    textAlign = TextAlign.Center,
                )
            },
            text = {
                Text(
                    if (c.phase == null) {
                        "Every target on the roadmap is checked off. Welcome to the Air Force Academy, Cadet!"
                    } else {
                        val nextPhase = Roadmap.phases.firstOrNull { it.grade == c.phase.grade + 1 }
                        buildString {
                            append("${Timeline.gradeLabel(c.phase.grade)}: ${c.phase.name} is complete. Outstanding work!")
                            if (nextPhase != null) append("\n\nNext phase: ${Timeline.gradeLabel(nextPhase.grade)}, ${nextPhase.name}.")
                            if (c.next != null) append("\n\nNext target: ${c.next.title}")
                        }
                    },
                )
            },
            confirmButton = {
                Button(onClick = {
                    celebration = null
                    c.next?.let { focusId = it.id }
                }) { Text(if (c.next != null) "Go to next target" else "Celebrate!") }
            },
            dismissButton = if (c.next != null) {
                { TextButton(onClick = { celebration = null }) { Text("Close") } }
            } else {
                null
            },
        )
    }
}
