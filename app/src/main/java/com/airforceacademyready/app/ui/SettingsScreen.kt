package com.airforceacademyready.app.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.unit.dp
import com.airforceacademyready.app.BuildConfig
import com.airforceacademyready.app.data.AppState
import com.airforceacademyready.app.data.Library
import com.airforceacademyready.app.data.Roadmap
import com.airforceacademyready.app.data.Timeline

@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
fun SettingsScreen(state: AppState, onBack: () -> Unit) {
    var name by rememberSaveable { mutableStateOf(state.cadetName) }
    var grade by rememberSaveable {
        mutableIntStateOf(state.currentGrade.coerceIn(Roadmap.FIRST_GRADE, Roadmap.LAST_GRADE))
    }
    var confirmReset by remember { mutableStateOf(false) }
    var saved by remember { mutableStateOf(false) }
    val plan = Timeline.Plan(grade, Timeline.schoolYearStart(state.today))

    Column(Modifier.fillMaxSize().background(MaterialTheme.colorScheme.background)) {
        ScreenHeader(title = "Settings", onBack = onBack)
        Column(
            Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(16.dp),
        ) {
            SettingsCard("Cadet profile") {
                OutlinedTextField(
                    value = name,
                    onValueChange = { name = it.take(30); saved = false },
                    label = { Text("Son's first name") },
                    singleLine = true,
                    keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Words, imeAction = ImeAction.Done),
                    modifier = Modifier.fillMaxWidth().testTag("name_field"),
                )
                Spacer(Modifier.height(16.dp))
                Text("Grade this school year", style = MaterialTheme.typography.titleSmall)
                Spacer(Modifier.height(8.dp))
                FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    (Roadmap.FIRST_GRADE..Roadmap.LAST_GRADE).forEach { g ->
                        FilterChip(
                            selected = grade == g,
                            onClick = { grade = g; saved = false },
                            label = { Text("${g}th") },
                        )
                    }
                }
                Spacer(Modifier.height(8.dp))
                Text(
                    "The grade moves up automatically every August. Target: USAFA Class of ${plan.academyClassYear}; " +
                        "the application opens ${Timeline.format(plan.applicationOpens)}.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                Spacer(Modifier.height(16.dp))
                Button(
                    onClick = { state.updateProfile(name, grade); saved = true },
                    modifier = Modifier.fillMaxWidth().testTag("save_profile"),
                ) { Text(if (saved) "Saved ✓" else "Save") }
            }

            SettingsCard("Progress") {
                Text(
                    "${state.completedCount} of ${state.totalCount} targets complete. Progress is saved on this phone and " +
                        "included in Android's automatic backup.",
                    style = MaterialTheme.typography.bodyMedium,
                )
                Spacer(Modifier.height(12.dp))
                OutlinedButton(onClick = { confirmReset = true }, modifier = Modifier.fillMaxWidth()) {
                    Text("Reset all progress", color = MaterialTheme.colorScheme.error)
                }
            }

            SettingsCard("About this roadmap") {
                Text(
                    "Air Force Academy Ready turns the path to the U.S. Air Force Academy into a step-by-step checklist " +
                        "across seven categories, from 6th grade to Basic Cadet Training. It includes " +
                        "${Roadmap.all.size} targets and ${Library.all.size} learning resources.",
                    style = MaterialTheme.typography.bodyMedium,
                )
                Spacer(Modifier.height(8.dp))
                Text(
                    "This is an independent family planning tool. It is not affiliated with or endorsed by the U.S. Air Force " +
                        "Academy or the Department of the Air Force. Admission requirements and dates change, so always confirm " +
                        "details at academyadmissions.com and with your Admissions Liaison Officer. Fitness goals are " +
                        "suggestions, not official standards.",
                    style = MaterialTheme.typography.bodySmall,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
                Spacer(Modifier.height(8.dp))
                Text(
                    "Version ${BuildConfig.VERSION_NAME}",
                    style = MaterialTheme.typography.labelMedium,
                    color = MaterialTheme.colorScheme.onSurfaceVariant,
                )
            }
            Spacer(Modifier.height(24.dp))
        }
    }

    if (confirmReset) {
        AlertDialog(
            onDismissRequest = { confirmReset = false },
            title = { Text("Reset all progress?") },
            text = { Text("This unchecks all ${state.completedCount} completed targets. It can't be undone.") },
            confirmButton = {
                TextButton(onClick = { state.resetProgress(); confirmReset = false }) {
                    Text("Reset", color = MaterialTheme.colorScheme.error)
                }
            },
            dismissButton = { TextButton(onClick = { confirmReset = false }) { Text("Cancel") } },
        )
    }
}

@Composable
private fun SettingsCard(title: String, content: @Composable () -> Unit) {
    Surface(
        shape = RoundedCornerShape(16.dp),
        color = MaterialTheme.colorScheme.surface,
        border = BorderStroke(1.dp, MaterialTheme.colorScheme.outlineVariant),
        modifier = Modifier.fillMaxWidth().padding(bottom = 12.dp),
    ) {
        Column(Modifier.padding(16.dp)) {
            Text(title, style = MaterialTheme.typography.titleMedium)
            Spacer(Modifier.height(12.dp))
            content()
        }
    }
}
