package com.airforceacademyready.app.ui

import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.ExpandLess
import androidx.compose.material.icons.filled.ExpandMore
import androidx.compose.material.icons.filled.MyLocation
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import com.airforceacademyready.app.data.AppState
import com.airforceacademyready.app.data.Milestone
import com.airforceacademyready.app.data.Phase
import com.airforceacademyready.app.data.Roadmap
import com.airforceacademyready.app.data.Timeline
import com.airforceacademyready.app.ui.theme.AirForceBlue
import com.airforceacademyready.app.ui.theme.Gold
import com.airforceacademyready.app.ui.theme.Navy
import com.airforceacademyready.app.ui.theme.Silver
import com.airforceacademyready.app.ui.theme.Success
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

private sealed interface RoadmapEntry {
    val key: String

    data class Header(val phase: Phase) : RoadmapEntry {
        override val key = "header_${phase.grade}"
    }

    data class Focus(val phase: Phase) : RoadmapEntry {
        override val key = "focus_${phase.grade}"
    }

    data class Item(val milestone: Milestone) : RoadmapEntry {
        override val key = milestone.id
    }
}

@OptIn(ExperimentalFoundationApi::class)
@Composable
fun RoadmapScreen(
    state: AppState,
    focusId: String?,
    onFocusHandled: () -> Unit,
    onCheck: (Milestone, Boolean) -> Unit,
) {
    val target = state.nextTarget
    val currentGrade = state.currentGrade
    // Open by default: the grade with the next target and the current grade.
    var expanded by rememberSaveable {
        mutableStateOf(setOfNotNull(target?.grade, currentGrade.coerceIn(Roadmap.FIRST_GRADE, Roadmap.LAST_GRADE)).toList())
    }
    var openDetails by remember { mutableStateOf(setOf<String>()) }
    var highlighted by remember { mutableStateOf<String?>(null) }
    val listState = rememberLazyListState()
    val scope = rememberCoroutineScope()

    val entries = buildList {
        Roadmap.phases.forEach { phase ->
            add(RoadmapEntry.Header(phase))
            if (phase.grade in expanded) {
                add(RoadmapEntry.Focus(phase))
                phase.milestones.forEach { add(RoadmapEntry.Item(it)) }
            }
        }
    }

    fun indexOf(id: String, grades: Collection<Int>): Int {
        var index = 0
        Roadmap.phases.forEach { phase ->
            index++ // header
            if (phase.grade in grades) {
                index++ // focus line
                phase.milestones.forEach { m ->
                    if (m.id == id) return index
                    index++
                }
            }
        }
        return 0
    }

    // Lead the eye to a target: open its grade, scroll to it, and flash it.
    LaunchedEffect(focusId) {
        val id = focusId ?: return@LaunchedEffect
        val m = Roadmap.milestone(id) ?: return@LaunchedEffect onFocusHandled()
        val grades = (expanded + m.grade).distinct()
        expanded = grades
        openDetails = openDetails + id
        delay(350)
        scrollTo(listState, indexOf(id, grades))
        highlighted = id
        onFocusHandled()
    }

    LaunchedEffect(highlighted) {
        if (highlighted != null) {
            delay(1600)
            highlighted = null
        }
    }

    Column(Modifier.fillMaxSize().background(MaterialTheme.colorScheme.background)) {
        ScreenHeader(
            title = "Roadmap",
            subtitle = "6th grade to the Academy · ${state.totalCount} targets",
            actions = {
                if (target != null) {
                    TextButton(
                        onClick = {
                            scope.launch {
                                val grades = (expanded + target.grade).distinct()
                                expanded = grades
                                delay(100)
                                scrollTo(listState, indexOf(target.id, grades))
                                highlighted = target.id
                            }
                        },
                        modifier = Modifier.testTag("jump_to_target"),
                    ) {
                        Icon(Icons.Filled.MyLocation, null, tint = Gold, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(6.dp))
                        Text("Next target", color = Gold)
                    }
                }
            },
        ) {
            Spacer(Modifier.height(4.dp))
            SlimProgress(state.completedCount.toFloat() / state.totalCount, Gold, Modifier.fillMaxWidth())
            Spacer(Modifier.height(6.dp))
            Text(
                "${state.completedCount} of ${state.totalCount} complete · tap a target for details and study links",
                style = MaterialTheme.typography.labelMedium,
                color = Silver,
            )
        }
        LazyColumn(
            state = listState,
            modifier = Modifier.fillMaxSize().testTag("roadmap_list"),
        ) {
            entries.forEach { entry ->
                when (entry) {
                    is RoadmapEntry.Header -> stickyHeader(key = entry.key) {
                        val phase = entry.phase
                        PhaseHeader(
                            phase = phase,
                            yearLabel = state.plan.schoolYearLabel(phase.grade),
                            done = state.done(phase),
                            isCurrentGrade = phase.grade == currentGrade,
                            expanded = phase.grade in expanded,
                            onToggle = {
                                expanded = if (phase.grade in expanded) expanded - phase.grade else expanded + phase.grade
                            },
                        )
                    }
                    is RoadmapEntry.Focus -> item(key = entry.key) {
                        Text(
                            entry.phase.focus,
                            style = MaterialTheme.typography.bodyMedium,
                            fontStyle = FontStyle.Italic,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                            modifier = Modifier.padding(start = 24.dp, end = 24.dp, top = 4.dp, bottom = 8.dp),
                        )
                    }
                    is RoadmapEntry.Item -> item(key = entry.key) {
                        val m = entry.milestone
                        MilestoneRow(
                            milestone = m,
                            done = state.isDone(m),
                            completedOn = state.completedOn(m),
                            isTarget = m.id == target?.id,
                            highlighted = m.id == highlighted,
                            expanded = m.id in openDetails,
                            onToggleExpand = {
                                openDetails = if (m.id in openDetails) openDetails - m.id else openDetails + m.id
                            },
                            onCheck = { onCheck(m, it) },
                            modifier = Modifier.testTag("row_${m.id}"),
                        )
                    }
                }
            }
            item(key = "end") { Spacer(Modifier.height(24.dp)) }
        }
    }
}

private suspend fun scrollTo(listState: LazyListState, index: Int) {
    // Leave room above the row for the sticky grade header.
    listState.animateScrollToItem(index = index, scrollOffset = -180)
}

@Composable
private fun PhaseHeader(
    phase: Phase,
    yearLabel: String,
    done: Int,
    isCurrentGrade: Boolean,
    expanded: Boolean,
    onToggle: () -> Unit,
) {
    val total = phase.milestones.size
    val complete = done == total
    Surface(color = MaterialTheme.colorScheme.background) {
        Row(
            Modifier
                .fillMaxWidth()
                .clickable(onClick = onToggle)
                .padding(horizontal = 16.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(
                Modifier
                    .size(44.dp)
                    .clip(CircleShape)
                    .background(if (complete) Success else if (isCurrentGrade) AirForceBlue else Navy),
                contentAlignment = Alignment.Center,
            ) {
                if (complete) {
                    Icon(Icons.Filled.Check, contentDescription = "Complete", tint = Color.White)
                } else {
                    Text("${phase.grade}", color = Color.White, style = MaterialTheme.typography.titleMedium, fontWeight = FontWeight.Bold)
                }
            }
            Spacer(Modifier.width(12.dp))
            Column(Modifier.weight(1f)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        "${Timeline.gradeLabel(phase.grade)} · $yearLabel",
                        style = MaterialTheme.typography.labelLarge,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                    )
                    if (isCurrentGrade) {
                        Spacer(Modifier.width(6.dp))
                        Pill("YOU ARE HERE", Gold, Navy)
                    }
                }
                Text(phase.name, style = MaterialTheme.typography.titleMedium)
                Spacer(Modifier.height(4.dp))
                SlimProgress(done.toFloat() / total, if (complete) Success else AirForceBlue, Modifier.fillMaxWidth(0.9f))
            }
            Spacer(Modifier.width(8.dp))
            Text("$done/$total", style = MaterialTheme.typography.titleSmall, color = if (complete) Success else AirForceBlue)
            Icon(
                if (expanded) Icons.Filled.ExpandLess else Icons.Filled.ExpandMore,
                contentDescription = if (expanded) "Collapse" else "Expand",
                tint = MaterialTheme.colorScheme.onSurfaceVariant,
            )
        }
    }
}
