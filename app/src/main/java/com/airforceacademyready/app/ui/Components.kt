package com.airforceacademyready.app.ui

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.OpenInNew
import androidx.compose.material.icons.filled.ExpandLess
import androidx.compose.material.icons.filled.ExpandMore
import androidx.compose.material.icons.filled.TrackChanges
import androidx.compose.material3.Checkbox
import androidx.compose.material3.CheckboxDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.platform.UriHandler
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.airforceacademyready.app.data.Category
import com.airforceacademyready.app.data.Library
import com.airforceacademyready.app.data.Milestone
import com.airforceacademyready.app.data.Resource
import com.airforceacademyready.app.data.Timeline
import com.airforceacademyready.app.ui.theme.Gold
import com.airforceacademyready.app.ui.theme.GoldText
import com.airforceacademyready.app.ui.theme.HeaderBrush
import com.airforceacademyready.app.ui.theme.Silver
import java.time.LocalDate

/** Opens a link in the browser or YouTube app, ignoring devices that cannot. */
fun UriHandler.openSafely(url: String) {
    runCatching { openUri(url) }
}

/** The navy header used at the top of every screen. */
@Composable
fun ScreenHeader(
    title: String,
    subtitle: String? = null,
    onBack: (() -> Unit)? = null,
    actions: @Composable RowScope.() -> Unit = {},
    content: @Composable ColumnScope.() -> Unit = {},
) {
    Column(
        Modifier
            .fillMaxWidth()
            .background(HeaderBrush)
            .statusBarsPadding()
            .padding(start = 8.dp, end = 8.dp, top = 8.dp, bottom = 16.dp),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            if (onBack != null) {
                IconButton(onClick = onBack) {
                    Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = Color.White)
                }
            } else {
                Spacer(Modifier.width(12.dp))
            }
            Column(Modifier.weight(1f).padding(vertical = 8.dp)) {
                Text(
                    "AIR FORCE ACADEMY READY",
                    color = Gold,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = 2.sp,
                )
                Text(title, style = MaterialTheme.typography.headlineSmall, color = Color.White)
                if (subtitle != null) {
                    Text(subtitle, style = MaterialTheme.typography.bodyMedium, color = Silver)
                }
            }
            actions()
        }
        Column(Modifier.padding(horizontal = 12.dp)) { content() }
    }
}

@Composable
fun ProgressRing(
    fraction: Float,
    modifier: Modifier = Modifier,
    size: Dp = 96.dp,
    stroke: Dp = 9.dp,
    trackColor: Color = Color.White.copy(alpha = 0.18f),
    progressColor: Color = Gold,
    content: @Composable ColumnScope.() -> Unit,
) {
    val animated by animateFloatAsState(fraction.coerceIn(0f, 1f), tween(700), label = "ring")
    Box(modifier.size(size), contentAlignment = Alignment.Center) {
        Canvas(Modifier.fillMaxSize()) {
            val s = stroke.toPx()
            val arc = Size(this.size.width - s, this.size.height - s)
            val topLeft = Offset(s / 2, s / 2)
            drawArc(trackColor, 0f, 360f, false, topLeft, arc, style = Stroke(s))
            drawArc(progressColor, -90f, 360f * animated, false, topLeft, arc, style = Stroke(s, cap = StrokeCap.Round))
        }
        Column(horizontalAlignment = Alignment.CenterHorizontally, content = content)
    }
}

@Composable
fun SlimProgress(fraction: Float, color: Color, modifier: Modifier = Modifier) {
    val animated by animateFloatAsState(fraction.coerceIn(0f, 1f), tween(600), label = "bar")
    LinearProgressIndicator(
        progress = { animated },
        modifier = modifier.height(6.dp).clip(CircleShape),
        color = color,
        trackColor = color.copy(alpha = 0.15f),
        drawStopIndicator = {},
        gapSize = 0.dp,
    )
}

@Composable
fun CategoryTag(category: Category, modifier: Modifier = Modifier) {
    Surface(color = category.color.copy(alpha = 0.12f), shape = CircleShape, modifier = modifier) {
        Row(
            Modifier.padding(horizontal = 8.dp, vertical = 3.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Icon(category.icon, contentDescription = null, tint = category.deep, modifier = Modifier.size(13.dp))
            Spacer(Modifier.width(4.dp))
            Text(category.shortTitle, color = category.deep, style = MaterialTheme.typography.labelMedium)
        }
    }
}

@Composable
fun Pill(text: String, background: Color, foreground: Color, modifier: Modifier = Modifier) {
    Surface(color = background, shape = CircleShape, modifier = modifier) {
        Text(
            text,
            color = foreground,
            fontSize = 10.sp,
            fontWeight = FontWeight.Bold,
            letterSpacing = 1.sp,
            modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp),
        )
    }
}

@Composable
fun SectionTitle(text: String, modifier: Modifier = Modifier) {
    Text(
        text.uppercase(),
        style = MaterialTheme.typography.labelLarge,
        color = MaterialTheme.colorScheme.onSurfaceVariant,
        letterSpacing = 1.5.sp,
        modifier = modifier.padding(start = 20.dp, end = 20.dp, top = 20.dp, bottom = 8.dp),
    )
}

/**
 * One checklist row. The current target gets a gold border and badge; a row
 * that was just led to flashes so the eye lands on it.
 */
@Composable
fun MilestoneRow(
    milestone: Milestone,
    done: Boolean,
    completedOn: LocalDate?,
    isTarget: Boolean,
    highlighted: Boolean,
    expanded: Boolean,
    onToggleExpand: () -> Unit,
    onCheck: (Boolean) -> Unit,
    modifier: Modifier = Modifier,
    showCategory: Boolean = true,
) {
    val background by animateColorAsState(
        when {
            highlighted -> Gold.copy(alpha = 0.30f)
            isTarget -> Color(0xFFFFF8E6)
            else -> MaterialTheme.colorScheme.surface
        },
        tween(500),
        label = "rowBg",
    )
    Surface(
        color = background,
        shape = RoundedCornerShape(14.dp),
        border = if (isTarget) BorderStroke(2.dp, Gold) else BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
        modifier = modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 4.dp),
    ) {
        Column(Modifier.clickable(onClick = onToggleExpand).padding(start = 4.dp, end = 12.dp, top = 6.dp, bottom = 6.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Checkbox(
                    checked = done,
                    onCheckedChange = onCheck,
                    colors = CheckboxDefaults.colors(checkedColor = milestone.category.color),
                )
                Column(Modifier.weight(1f).padding(vertical = 4.dp)) {
                    if (isTarget) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Filled.TrackChanges, null, tint = GoldText, modifier = Modifier.size(14.dp))
                            Spacer(Modifier.width(4.dp))
                            Text(
                                "NEXT TARGET",
                                color = GoldText,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                letterSpacing = 1.5.sp,
                            )
                        }
                        Spacer(Modifier.height(2.dp))
                    }
                    Text(
                        milestone.title,
                        style = MaterialTheme.typography.titleSmall,
                        color = if (done) MaterialTheme.colorScheme.onSurfaceVariant else MaterialTheme.colorScheme.onSurface,
                        textDecoration = if (done) TextDecoration.LineThrough else null,
                    )
                    if (showCategory) {
                        Spacer(Modifier.height(4.dp))
                        CategoryTag(milestone.category)
                    }
                }
                Icon(
                    if (expanded) Icons.Filled.ExpandLess else Icons.Filled.ExpandMore,
                    contentDescription = if (expanded) "Hide details" else "Show details",
                    tint = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            AnimatedVisibility(visible = expanded) {
                Column(Modifier.padding(start = 12.dp, top = 2.dp, bottom = 6.dp)) {
                    Text(milestone.detail, style = MaterialTheme.typography.bodyMedium)
                    if (done && completedOn != null) {
                        Spacer(Modifier.height(6.dp))
                        Text(
                            "Completed ${Timeline.format(completedOn)}",
                            style = MaterialTheme.typography.labelMedium,
                            color = milestone.category.deep,
                        )
                    }
                    ResourceLinks(Library.forMilestone(milestone.id))
                }
            }
        }
    }
}

/** "Learn & practice" links shown under a target's details. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun ResourceLinks(resources: List<Resource>, modifier: Modifier = Modifier) {
    if (resources.isEmpty()) return
    val uriHandler = LocalUriHandler.current
    Column(modifier.padding(top = 10.dp)) {
        Text(
            "LEARN & PRACTICE",
            style = MaterialTheme.typography.labelMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant,
            letterSpacing = 1.sp,
        )
        Spacer(Modifier.height(6.dp))
        FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            resources.forEach { r ->
                Surface(
                    shape = RoundedCornerShape(10.dp),
                    color = MaterialTheme.colorScheme.primaryContainer.copy(alpha = 0.6f),
                    modifier = Modifier
                        .clip(RoundedCornerShape(10.dp))
                        .clickable(role = Role.Button, onClickLabel = "Open ${r.title}") { uriHandler.openSafely(r.url) },
                ) {
                    Row(
                        Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Icon(r.type.icon, null, tint = r.type.tint, modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(6.dp))
                        Text(
                            r.title,
                            style = MaterialTheme.typography.labelLarge,
                            color = MaterialTheme.colorScheme.onPrimaryContainer,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                }
            }
        }
    }
}

/** A card for one learning resource, used in the Library. */
@Composable
fun ResourceCard(resource: Resource, modifier: Modifier = Modifier) {
    val uriHandler = LocalUriHandler.current
    Surface(
        shape = RoundedCornerShape(14.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
        modifier = modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 4.dp)
            .clip(RoundedCornerShape(14.dp))
            .clickable(role = Role.Button, onClickLabel = "Open ${resource.title}") { uriHandler.openSafely(resource.url) },
    ) {
        Row(Modifier.padding(12.dp), verticalAlignment = Alignment.Top) {
            Box(
                Modifier
                    .size(40.dp)
                    .clip(RoundedCornerShape(10.dp))
                    .background(resource.type.tint.copy(alpha = 0.12f)),
                contentAlignment = Alignment.Center,
            ) {
                Icon(resource.type.icon, null, tint = resource.type.tint)
            }
            Spacer(Modifier.width(12.dp))
            Column(Modifier.weight(1f)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text(
                        resource.type.label.uppercase(),
                        color = resource.type.tint,
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Bold,
                        letterSpacing = 1.sp,
                    )
                    if (resource.forParents) {
                        Spacer(Modifier.width(6.dp))
                        Pill("FOR PARENTS", MaterialTheme.colorScheme.secondaryContainer, MaterialTheme.colorScheme.onSecondaryContainer)
                    }
                    if (resource.grades != null) {
                        Spacer(Modifier.width(6.dp))
                        Text(
                            resource.grades,
                            style = MaterialTheme.typography.labelSmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant,
                        )
                    }
                }
                Text(resource.title, style = MaterialTheme.typography.titleSmall)
                Text(
                    resource.note,
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            Icon(
                Icons.AutoMirrored.Filled.OpenInNew,
                contentDescription = null,
                tint = MaterialTheme.colorScheme.onSurfaceVariant,
                modifier = Modifier.padding(start = 8.dp).size(18.dp),
            )
        }
    }
}
