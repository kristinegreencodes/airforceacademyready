package com.airforceacademyready.app.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.airforceacademyready.app.data.AppState
import com.airforceacademyready.app.data.Category
import com.airforceacademyready.app.data.Milestone
import com.airforceacademyready.app.data.Roadmap
import com.airforceacademyready.app.data.Timeline
import com.airforceacademyready.app.ui.theme.Gold
import com.airforceacademyready.app.ui.theme.GoldText
import com.airforceacademyready.app.ui.theme.Silver
import kotlinx.coroutines.delay

@Composable
fun CategoriesScreen(state: AppState, onOpen: (Category) -> Unit) {
    Column(Modifier.fillMaxSize().background(MaterialTheme.colorScheme.background)) {
        ScreenHeader(title = "Categories", subtitle = "Seven areas the Academy looks at")
        LazyVerticalGrid(
            columns = GridCells.Fixed(2),
            contentPadding = PaddingValues(16.dp),
            horizontalArrangement = Arrangement.spacedBy(12.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
            modifier = Modifier.fillMaxSize(),
        ) {
            items(Category.entries, key = { it.name }) { c ->
                CategoryCard(c, state.done(c), Roadmap.inCategory(c).size, state.nextTarget(c), onClick = { onOpen(c) })
            }
            item(span = { GridItemSpan(2) }) {
                Text(
                    "Tap a category to see its checklist from 6th through 12th grade.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.padding(4.dp),
                )
            }
        }
    }
}

@Composable
private fun CategoryCard(category: Category, done: Int, total: Int, next: Milestone?, onClick: () -> Unit) {
    Surface(
        shape = RoundedCornerShape(18.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(18.dp))
            .clickable(onClick = onClick)
            .testTag("category_${category.name}"),
    ) {
        Column(Modifier.padding(14.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(
                    Modifier.size(42.dp).clip(RoundedCornerShape(12.dp)).background(category.color.copy(alpha = 0.14f)),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(category.icon, null, tint = category.deep)
                }
                Spacer(Modifier.weight(1f))
                Text("$done/$total", style = MaterialTheme.typography.titleSmall, color = category.deep)
            }
            Spacer(Modifier.height(10.dp))
            Text(category.title, style = MaterialTheme.typography.titleSmall, maxLines = 2, minLines = 2)
            Spacer(Modifier.height(8.dp))
            SlimProgress(done.toFloat() / total, category.color, Modifier.fillMaxWidth())
            Spacer(Modifier.height(8.dp))
            Text(
                if (next == null) "All complete!" else "Next: ${next.title}",
                style = MaterialTheme.typography.bodySmall,
                color = MaterialTheme.colorScheme.onSurfaceVariant,
                maxLines = 2,
                minLines = 2,
                overflow = TextOverflow.Ellipsis,
            )
        }
    }
}

@Composable
fun CategoryDetailScreen(
    state: AppState,
    category: Category,
    focusId: String?,
    onFocusHandled: () -> Unit,
    onCheck: (Milestone, Boolean) -> Unit,
    onBack: () -> Unit,
) {
    val milestones = Roadmap.inCategory(category)
    val target = state.nextTarget(category)
    val done = state.done(category)
    var openDetails by remember { mutableStateOf(setOfNotNull(target?.id)) }
    var highlighted by remember { mutableStateOf<String?>(null) }
    val listState = rememberLazyListState()

    // List layout: one grade label before each grade's targets.
    val rows: List<Any> = buildList {
        milestones.groupBy { it.grade }.forEach { (grade, items) ->
            add(grade)
            addAll(items)
        }
    }

    LaunchedEffect(focusId) {
        val id = focusId ?: return@LaunchedEffect
        val index = rows.indexOfFirst { it is Milestone && it.id == id }
        if (index < 0) return@LaunchedEffect onFocusHandled()
        openDetails = openDetails + id
        delay(350)
        listState.animateScrollToItem(index, scrollOffset = -40)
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
        ScreenHeader(title = category.title, onBack = onBack) {
            Text(category.description, style = MaterialTheme.typography.bodyMedium, color = Silver)
            Spacer(Modifier.height(10.dp))
            SlimProgress(done.toFloat() / milestones.size, Gold, Modifier.fillMaxWidth())
            Spacer(Modifier.height(6.dp))
            Text(
                "$done of ${milestones.size} complete" + (target?.let { " · next: ${it.title}" } ?: ""),
                style = MaterialTheme.typography.labelMedium,
                color = Color.White,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
        }
        LazyColumn(state = listState, modifier = Modifier.fillMaxSize().testTag("category_list")) {
            rows.forEach { row ->
                when (row) {
                    is Int -> item(key = "grade_$row") {
                        Text(
                            Timeline.gradeLabel(row).uppercase() + " · " + state.plan.schoolYearLabel(row),
                            style = MaterialTheme.typography.labelLarge,
                            color = if (row == state.currentGrade) GoldText else MaterialTheme.colorScheme.onSurfaceVariant,
                            modifier = Modifier.padding(start = 20.dp, top = 16.dp, bottom = 4.dp),
                        )
                    }
                    is Milestone -> item(key = row.id) {
                        MilestoneRow(
                            milestone = row,
                            done = state.isDone(row),
                            completedOn = state.completedOn(row),
                            isTarget = row.id == target?.id,
                            highlighted = row.id == highlighted,
                            expanded = row.id in openDetails,
                            onToggleExpand = {
                                openDetails = if (row.id in openDetails) openDetails - row.id else openDetails + row.id
                            },
                            onCheck = { onCheck(row, it) },
                            showCategory = false,
                            modifier = Modifier.testTag("row_${row.id}"),
                        )
                    }
                }
            }
            item(key = "end") { Spacer(Modifier.height(24.dp)) }
        }
    }
}
