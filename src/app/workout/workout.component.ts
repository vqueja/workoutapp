import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule, MatSelectChange } from '@angular/material/select';
import { MatCheckboxModule, MatCheckboxChange } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { WorkoutService } from './workout.service';

@Component({
    selector: 'app-workout',
    standalone: true,
    imports: [
        CommonModule,
        FormsModule,
        MatCardModule,
        MatButtonModule,
        MatSelectModule,
        MatCheckboxModule,
        MatFormFieldModule,
        MatIconModule
    ],
    templateUrl: './workout.component.html',
    styleUrl: './workout.component.scss'
})
export class WorkoutComponent {
    private workoutService = inject(WorkoutService);

    weeklyPlan = this.workoutService.weeklyPlan;
    availableWorkouts = this.workoutService.availableWorkouts;

    // Track edit mode for each day
    editingDays = signal<Record<string, boolean>>({});

    // Track temporary state during editing
    tempSelections = signal<Record<string, { bodyParts: string[], exercises: Set<string> }>>({});

    startEditing(day: string) {
        const currentPlan = this.weeklyPlan().find(d => d.day === day);
        if (!currentPlan) return;

        // Initialize temp state with current selections
        const currentBodyParts = currentPlan.selectedBodyParts || [];
        const currentExercises = new Set(currentPlan.selectedExercises || []);

        this.tempSelections.update(prev => ({
            ...prev,
            [day]: { bodyParts: currentBodyParts, exercises: currentExercises }
        }));

        this.editingDays.update(prev => ({ ...prev, [day]: true }));
    }

    setToRest(day: string) {
        this.workoutService.setDayType(day, 'REST');
    }

    cancelEditing(day: string) {
        this.editingDays.update(prev => ({ ...prev, [day]: false }));
        // Cleanup temp state
        this.tempSelections.update(prev => {
            const newState = { ...prev };
            delete newState[day];
            return newState;
        });
    }

    saveEditing(day: string) {
        const selection = this.tempSelections()[day];
        if (selection) {
            this.workoutService.updateDayPlan(day, selection.bodyParts, Array.from(selection.exercises));
        }
        this.editingDays.update(prev => ({ ...prev, [day]: false }));
    }

    onBodyPartChange(day: string, index: number, event: MatSelectChange) {
        const bodyPart = event.value;

        this.tempSelections.update(prev => {
            const current = prev[day] || { bodyParts: [], exercises: new Set() };
            const newBodyParts = [...current.bodyParts];

            if (bodyPart) {
                newBodyParts[index] = bodyPart;
            } else {
                newBodyParts.splice(index, 1);
            }

            // Filter out empty strings and keep unique
            const uniqueBodyParts = Array.from(new Set(newBodyParts.filter(Boolean)));

            return {
                ...prev,
                [day]: { ...current, bodyParts: uniqueBodyParts }
            };
        });
    }

    toggleExercise(day: string, exercise: string, event: MatCheckboxChange) {
        const isChecked = event.checked;

        this.tempSelections.update(prev => {
            const current = prev[day];
            if (!current) return prev;

            const newExercises = new Set(current.exercises);
            if (isChecked) {
                newExercises.add(exercise);
            } else {
                newExercises.delete(exercise);
            }

            return {
                ...prev,
                [day]: { ...current, exercises: newExercises }
            };
        });
    }

    getAvailableExercises(bodyParts: string[]) {
        if (!bodyParts || bodyParts.length === 0) return [];

        return this.availableWorkouts()
            .filter(w => bodyParts.includes(w.bodyPart))
            .flatMap(w => w.exercises);
    }

    isEditing(day: string) {
        return this.editingDays()[day];
    }

    getTempBodyParts(day: string) {
        return this.tempSelections()[day]?.bodyParts || [];
    }

    getTempBodyPart(day: string, index: number) {
        return this.tempSelections()[day]?.bodyParts[index] || '';
    }

    isExerciseSelected(day: string, exercise: string) {
        return this.tempSelections()[day]?.exercises.has(exercise);
    }
}
