package com.airforceacademyready.app.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.FamilyRestroom
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import com.airforceacademyready.app.data.Category
import com.airforceacademyready.app.data.Library
import com.airforceacademyready.app.data.ResourceType

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun LibraryScreen() {
    var typeName by rememberSaveable { mutableStateOf<String?>(null) }
    var categoryName by rememberSaveable { mutableStateOf<String?>(null) }
    var parentsOnly by rememberSaveable { mutableStateOf(false) }
    val type = typeName?.let { ResourceType.valueOf(it) }
    val category = categoryName?.let { Category.valueOf(it) }

    val shown = Library.all.filter {
        (type == null || it.type == type) &&
            (category == null || it.category == category) &&
            (!parentsOnly || it.forParents)
    }
    val grouped = shown.groupBy { it.category }

    Column(Modifier.fillMaxSize().background(MaterialTheme.colorScheme.background)) {
        ScreenHeader(
            title = "Library",
            subtitle = "Videos, books, courses & practice to teach and train",
        )
        LazyRow(
            contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            item {
                FilterChip(selected = type == null && !parentsOnly, onClick = { typeName = null; parentsOnly = false }, label = { Text("All") })
            }
            items(ResourceType.entries) { t ->
                FilterChip(
                    selected = type == t,
                    onClick = { typeName = if (type == t) null else t.name },
                    label = { Text(t.plural) },
                    leadingIcon = { Icon(t.icon, null, tint = t.tint, modifier = Modifier.size(18.dp)) },
                    modifier = Modifier.testTag("filter_${t.name}"),
                )
            }
            item {
                FilterChip(
                    selected = parentsOnly,
                    onClick = { parentsOnly = !parentsOnly },
                    label = { Text("For parents") },
                    leadingIcon = { Icon(Icons.Filled.FamilyRestroom, null, modifier = Modifier.size(18.dp)) },
                )
            }
        }
        LazyRow(
            contentPadding = PaddingValues(start = 16.dp, end = 16.dp, bottom = 4.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            item {
                FilterChip(selected = category == null, onClick = { categoryName = null }, label = { Text("All areas") })
            }
            items(Category.entries) { c ->
                FilterChip(
                    selected = category == c,
                    onClick = { categoryName = if (category == c) null else c.name },
                    label = { Text(c.shortTitle) },
                    leadingIcon = { Icon(c.icon, null, tint = c.deep, modifier = Modifier.size(18.dp)) },
                    colors = FilterChipDefaults.filterChipColors(selectedContainerColor = c.color.copy(alpha = 0.18f)),
                )
            }
        }
        LazyColumn(Modifier.fillMaxSize().testTag("library_list")) {
            if (shown.isEmpty()) {
                item {
                    Text(
                        "Nothing matches these filters yet.",
                        style = MaterialTheme.typography.bodyMedium,
                        modifier = Modifier.padding(24.dp),
                    )
                }
            }
            grouped.forEach { (c, resources) ->
                item(key = "cat_${c.name}") {
                    Row(
                        Modifier.padding(start = 20.dp, end = 20.dp, top = 16.dp, bottom = 4.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Icon(c.icon, null, tint = c.deep, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(8.dp))
                        Text(c.title, style = MaterialTheme.typography.titleSmall, color = c.deep)
                        Spacer(Modifier.width(6.dp))
                        Text("${resources.size}", style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
                    }
                }
                items(resources, key = { it.id }) { r -> ResourceCard(r) }
            }
            item(key = "footnote") {
                Text(
                    "Video topics open a YouTube search, so you always see current videos; preview them before your son watches. " +
                        "Books open Open Library, where many can be borrowed free, or look for them at your public library. " +
                        "Study links also appear under each target on the Roadmap.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                    modifier = Modifier.padding(start = 20.dp, end = 20.dp, top = 16.dp, bottom = 24.dp),
                )
            }
            item { Spacer(Modifier.height(8.dp)) }
        }
    }
}
