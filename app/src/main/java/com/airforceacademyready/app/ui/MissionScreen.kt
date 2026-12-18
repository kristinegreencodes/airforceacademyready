package com.airforceacademyready.app.ui

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.EmojiEvents
import androidx.compose.material.icons.filled.Flight
import androidx.compose.material.icons.filled.School
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.TrackChanges
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.airforceacademyready.app.data.AppState
import com.airforceacademyready.app.data.Category
import com.airforceacademyready.app.data.Library
import com.airforceacademyready.app.data.Milestone
import com.airforceacademyready.app.data.Roadmap
import com.airforceacademyready.app.data.Timeline
import com.airforceacademyready.app.ui.theme.AirForceBlue
import com.airforceacademyready.app.ui.theme.Gold
import com.airforceacademyready.app.ui.theme.GoldText
import com.airforceacademyready.app.ui.theme.HeaderBrush
import com.airforceacademyready.app.ui.theme.Navy
import com.airforceacademyready.app.ui.theme.Silver

@Composable
fun MissionScreen(
    state: AppState,
    onComplete: (Milestone) -> Unit,
    onShowOnRoadmap: (Milestone) -> Unit,
    onOpenCategory: (Category) -> Unit,
    onOpenSettings: () -> Unit,
) {
    Column(
        Modifier
            .fillMaxSize()
            .background(MaterialTheme.colorScheme.background)
            .verticalScroll(rememberScrollState()),
    ) {
        Hero(state, onOpenSettings)
        NextTargetCard(state.nextTarget, onComplete, onShowOnRoadmap)
        CurrentPhaseCard(state, onShowOnRoadmap)
        UpNext(state.upcoming(3), onShowOnRoadmap)
        SectionTitle("Categories")
        CategoryStrip(state, onOpenCategory)
        SectionTitle("Mission timeline")
        TimelineCard(state)
        Spacer(Modifier.height(24.dp))
    }
}

@Composable
private fun Hero(state: AppState, onOpenSettings: () -> Unit) {
    val plan = state.plan
    val done = state.completedCount
    val total = state.totalCount
    Box(
        Modifier
            .fillMaxWidth()
            .background(HeaderBrush)
            .statusBarsPadding()
            .padding(start = 20.dp, end = 8.dp, top = 8.dp, bottom = 24.dp),
    ) {
        Column {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.Filled.Flight, null, tint = Gold, modifier = Modifier.size(16.dp))
                Spacer(Modifier.width(6.dp))
                Text(
                    "AIR FORCE ACADEMY READY",
                    color = Gold,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = 2.sp,
                    modifier = Modifier.weight(1f),
                )
                IconButton(onClick = onOpenSettings, modifier = Modifier.testTag("open_settings")) {
                    Icon(Icons.Filled.Settings, contentDescription = "Settings", tint = Color.White)
                }
            }
            Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.padding(end = 12.dp)) {
                Column(Modifier.weight(1f)) {
                    Text(
                        if (state.cadetName.isBlank()) "Future Cadet" else "Cadet ${state.cadetName}",
                        style = MaterialTheme.typography.headlineSmall,
                        color = Color.White,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                    )
                    Spacer(Modifier.height(4.dp))
                    Text(
                        Timeline.gradeLabel(state.currentGrade),
                        style = MaterialTheme.typography.titleMedium,
                        color = Silver,
                    )
                    Text(
                        "Aiming for USAFA Class of ${plan.academyClassYear}",
                        style = MaterialTheme.typography.bodyMedium,
                        color = Silver,
                    )
                    if (state.cadetName.isBlank()) {
                        Text(
                            "Tap ⚙ to add his name and grade",
                            style = MaterialTheme.typography.labelMedium,
                            color = Gold,
                            modifier = Modifier.padding(top = 6.dp).clickable(onClick = onOpenSettings),
                        )
                    }
                }
                ProgressRing(fraction = done.toFloat() / total, size = 104.dp) {
                    Text(
                        "${(done * 100f / total).toInt()}%",
                        color = Color.White,
                        style = MaterialTheme.typography.titleLarge,
                    )
                    Text("$done of $total", color = Silver, fontSize = 11.sp)
                }
            }
        }
    }
}

@Composable
private fun NextTargetCard(
    target: Milestone?,
    onComplete: (Milestone) -> Unit,
    onShowOnRoadmap: (Milestone) -> Unit,
) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .padding(start = 16.dp, end = 16.dp, top = 16.dp),
        shape = RoundedCornerShape(20.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        elevation = CardDefaults.cardElevation(defaultElevation = 3.dp),
        border = BorderStroke(2.dp, Gold),
    ) {
        AnimatedContent(
            targetState = target,
            contentKey = { it?.id },
            transitionSpec = {
                (slideInHorizontally { it / 2 } + fadeIn()) togetherWith (slideOutHorizontally { -it / 2 } + fadeOut())
            },
            label = "nextTarget",
        ) { m ->
            if (m == null) {
                Column(Modifier.fillMaxWidth().padding(24.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                    Icon(Icons.Filled.EmojiEvents, null, tint = GoldText, modifier = Modifier.size(48.dp))
                    Text("Mission accomplished!", style = MaterialTheme.typography.titleLarge)
                    Text("Every target on the roadmap is complete.", style = MaterialTheme.typography.bodyMedium)
                }
            } else {
                Column(Modifier.padding(20.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Filled.TrackChanges, null, tint = GoldText, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(6.dp))
                        Text(
                            "NEXT TARGET",
                            color = GoldText,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = 2.sp,
                            fontSize = 13.sp,
                            modifier = Modifier.weight(1f),
                        )
                        Pill(Timeline.gradeLabel(m.grade).uppercase(), Navy, Color.White)
                    }
                    Spacer(Modifier.height(12.dp))
                    CategoryTag(m.category)
                    Spacer(Modifier.height(8.dp))
                    Text(m.title, style = MaterialTheme.typography.titleLarge, modifier = Modifier.testTag("next_target_title"))
                    Spacer(Modifier.height(6.dp))
                    Text(m.detail, style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    ResourceLinks(Library.forMilestone(m.id))
                    Spacer(Modifier.height(16.dp))
                    Button(
                        onClick = { onComplete(m) },
                        modifier = Modifier.fillMaxWidth().height(52.dp).testTag("mark_complete"),
                        shape = RoundedCornerShape(14.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = AirForceBlue),
                    ) {
                        Icon(Icons.Filled.Check, null)
                        Spacer(Modifier.width(8.dp))
                        Text("Mark Complete", style = MaterialTheme.typography.titleMedium)
                    }
                    TextButton(onClick = { onShowOnRoadmap(m) }, modifier = Modifier.align(Alignment.CenterHorizontally)) {
                        Text("Show on roadmap")
                        Spacer(Modifier.width(4.dp))
                        Icon(Icons.AutoMirrored.Filled.ArrowForward, null, modifier = Modifier.size(16.dp))
                    }
                }
            }
        }
    }
}

@Composable
private fun CurrentPhaseCard(state: AppState, onShowOnRoadmap: (Milestone) -> Unit) {
    val grade = state.currentGrade.coerceIn(Roadmap.FIRST_GRADE, Roadmap.LAST_GRADE)
    val phase = Roadmap.phase(grade)
    val done = state.done(phase)
    val total = phase.milestones.size
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .padding(start = 16.dp, end = 16.dp, top = 12.dp)
            .clip(RoundedCornerShape(16.dp))
            .clickable { onShowOnRoadmap(phase.milestones.firstOrNull { !state.isDone(it) } ?: phase.milestones.first()) },
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
    ) {
        Column(Modifier.padding(16.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Pill("YOU ARE HERE", MaterialTheme.colorScheme.primaryContainer, Navy)
                Spacer(Modifier.width(8.dp))
                Text(
                    "${Timeline.gradeLabel(grade)} · ${state.plan.schoolYearLabel(grade)}",
                    style = MaterialTheme.typography.labelLarge,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.weight(1f),
                )
                Text("$done/$total", style = MaterialTheme.typography.titleSmall, color = AirForceBlue)
            }
            Spacer(Modifier.height(8.dp))
            Text(phase.name, style = MaterialTheme.typography.titleMedium)
            Text(phase.focus, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
            Spacer(Modifier.height(10.dp))
            SlimProgress(done.toFloat() / total, AirForceBlue, Modifier.fillMaxWidth())
        }
    }
}

@Composable
private fun UpNext(upcoming: List<Milestone>, onShowOnRoadmap: (Milestone) -> Unit) {
    if (upcoming.isEmpty()) return
    SectionTitle("Then up next")
    Surface(
        shape = RoundedCornerShape(16.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
        modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp),
    ) {
        Column {
            upcoming.forEachIndexed { i, m ->
                if (i > 0) HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
                Row(
                    Modifier
                        .fillMaxWidth()
                        .clickable { onShowOnRoadmap(m) }
                        .padding(horizontal = 16.dp, vertical = 12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Box(
                        Modifier.size(28.dp).clip(CircleShape).background(m.category.color.copy(alpha = 0.14f)),
                        contentAlignment = Alignment.Center,
                    ) {
                        Icon(m.category.icon, null, tint = m.category.deep, modifier = Modifier.size(16.dp))
                    }
                    Spacer(Modifier.width(12.dp))
                    Column(Modifier.weight(1f)) {
                        Text(m.title, style = MaterialTheme.typography.bodyLarge, maxLines = 2, overflow = TextOverflow.Ellipsis)
                        Text(
                            "${m.category.shortTitle} · ${Timeline.gradeLabel(m.grade)}",
                            style = MaterialTheme.typography.labelMedium,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                    Icon(Icons.AutoMirrored.Filled.KeyboardArrowRight, null, tint = MaterialTheme.colorScheme.onSurfaceVariant)
                }
            }
        }
    }
}

@Composable
private fun CategoryStrip(state: AppState, onOpenCategory: (Category) -> Unit) {
    Row(
        Modifier
            .horizontalScroll(rememberScrollState())
            .padding(horizontal = 16.dp),
        horizontalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        Category.entries.forEach { c ->
            val total = Roadmap.inCategory(c).size
            val done = state.done(c)
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = MaterialTheme.colorScheme.surface,
                border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
                modifier = Modifier
                    .width(120.dp)
                    .clip(RoundedCornerShape(16.dp))
                    .clickable { onOpenCategory(c) },
            ) {
                Column(Modifier.padding(12.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                    ProgressRing(
                        fraction = done.toFloat() / total,
                        size = 56.dp,
                        stroke = 5.dp,
                        trackColor = c.color.copy(alpha = 0.15f),
                        progressColor = c.color,
                    ) {
                        Icon(c.icon, null, tint = c.deep, modifier = Modifier.size(22.dp))
                    }
                    Spacer(Modifier.height(8.dp))
                    Text(c.shortTitle, style = MaterialTheme.typography.labelLarge, maxLines = 1)
                    Text("$done/$total", style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                }
            }
        }
    }
}

@Composable
private fun TimelineCard(state: AppState) {
    val plan = state.plan
    val today = state.today
    val opensIn = Timeline.countdown(today, plan.applicationOpens)
    Surface(
        shape = RoundedCornerShape(16.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
        modifier = Modifier.fillMaxWidth().padding(horizontal = 16.dp),
    ) {
        Column(Modifier.padding(vertical = 4.dp)) {
            TimelineRow(
                Icons.Filled.CalendarMonth,
                "Application opens",
                "Pre-Candidate Questionnaire: ${Timeline.format(plan.applicationOpens)}",
                if (opensIn.isNotEmpty()) "in $opensIn" else null,
            )
            HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
            TimelineRow(
                Icons.Filled.CalendarMonth,
                "Questionnaire closes",
                Timeline.format(plan.questionnaireCloses) + " (senior year)",
                null,
            )
            HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
            TimelineRow(Icons.Filled.School, "High school graduation", "Spring ${plan.highSchoolGraduationYear}", null)
            HorizontalDivider(color = MaterialTheme.colorScheme.outlineVariant)
            TimelineRow(
                Icons.Filled.Flight,
                "Report to Basic Cadet Training",
                "Summer ${plan.highSchoolGraduationYear} · Class of ${plan.academyClassYear}",
                null,
            )
        }
    }
    Text(
        "Dates follow the Academy's usual cycle. Always confirm current dates at academyadmissions.com.",
        style = MaterialTheme.typography.bodySmall,
        color = MaterialTheme.colorScheme.onSurfaceVariant,
        modifier = Modifier.padding(horizontal = 20.dp, vertical = 8.dp),
    )
}

@Composable
private fun TimelineRow(icon: ImageVector, title: String, value: String, badge: String?) {
    Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 12.dp), verticalAlignment = Alignment.CenterVertically) {
        Icon(icon, null, tint = AirForceBlue, modifier = Modifier.size(22.dp))
        Spacer(Modifier.width(12.dp))
        Column(Modifier.weight(1f)) {
            Text(title, style = MaterialTheme.typography.titleSmall)
            Text(value, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
        }
        if (badge != null) {
            Pill(badge.uppercase(), MaterialTheme.colorScheme.secondaryContainer, MaterialTheme.colorScheme.onSecondaryContainer)
        }
    }
}
