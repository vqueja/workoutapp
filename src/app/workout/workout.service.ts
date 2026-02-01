import { Injectable, signal, inject, OnDestroy } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

export interface Workout {
    bodyPart: string;
    exercises: string[];
}

export interface DayPlan {
    day: string;
    type: 'WORKOUT' | 'REST';
    selectedBodyParts?: string[];
    selectedExercises?: string[];
}

@Injectable({
    providedIn: 'root'
})
export class WorkoutService {
    private http = inject(HttpClient);
    private apiUrl = 'http://localhost:3000/weeklyPlan';
    private destroy$ = new Subject<void>();

    readonly availableWorkouts = signal<Workout[]>([
        {
            bodyPart: "Chest",
            exercises: [
                "Bench Press",
                "Incline Dumbbell Press",
                "Chest Fly",
                "Push-Ups",
                "Cable Crossover"
            ]
        },
        {
            bodyPart: "Arms - Biceps",
            exercises: [
                "Bicep Curls",
                "Preacher Curls",
                "Hammer Curls",
                "Cable Bicep Curl",
                "Incline Bicep Curl",
                "Tricep Pushdown"
            ]
        },
        {
            bodyPart: "Arms - Triceps",
            exercises: [
                "Tricep Dips",
                "Tricep Pushdown",
                "Skull Crushers",
                "Cable Tricep Extension",
                "Kanta Tricep Extension"
            ]
        },
        {
            bodyPart: "Shoulders",
            exercises: [
                "Shoulder Press",
                "Lateral Raises",
                "Front Raises",
                "Rear Raises",
                "Cable Facepulls"
            ]
        },
        {
            bodyPart: "Back",
            exercises: [
                "Pull-Ups",
                "Deadlift",
                "Bent-Over Row",
                "Lat Pulldown",
                "Seated Cable Row",
                "Seated Machine Row",
                "Kelso Shrug"
            ]
        },
        {
            bodyPart: "Legs",
            exercises: [
                "Squats",
                "Leg Press",
                "Lunges",
                "Leg Extensions",
                "Hamstring Curls",
                "Calf Raises"
            ]
        }
    ]);

    readonly weeklyPlan = signal<DayPlan[]>([]);

    constructor() {
        this.loadWeeklyPlan();
    }

    ngOnDestroy() {
        this.destroy$.next();
        this.destroy$.complete();
    }

    private loadWeeklyPlan() {
        this.http.get<DayPlan[]>(this.apiUrl)
            .pipe(takeUntil(this.destroy$))
            .subscribe(plan => {
                this.weeklyPlan.set(plan);
            });
    }

    updateDayPlan(day: string, bodyParts: string[], exercises: string[]) {
        const currentPlan = this.weeklyPlan();
        const dayIndex = currentPlan.findIndex(d => d.day === day);
        if (dayIndex === -1) return;

        const updatedDay: DayPlan = {
            ...currentPlan[dayIndex],
            selectedBodyParts: bodyParts,
            selectedExercises: exercises,
            type: 'WORKOUT'
        };

        // We need to update the specific item in the array via API
        // json-server supports PUT/PATCH at /weeklyPlan/:id if items have IDs, 
        // but our items don't have IDs by default in the simple array structure we set up.
        // However, json-server treats the root array as the resource.
        // To update a specific item without IDs is tricky with default json-server if not using IDs.
        // Let's assume we replace the whole array or use IDs. 
        // For simplicity with the current structure, we'll update the local state and PUT the whole array 
        // OR we can give them IDs. 
        // Let's give them IDs in the db.json or just PUT the whole array for now (less efficient but works for 7 items).

        const newPlan = [...currentPlan];
        newPlan[dayIndex] = updatedDay;

        // Optimistic update
        this.weeklyPlan.set(newPlan);

        // Persist
        // Note: json-server replaces the entire resource if we PUT to /weeklyPlan? 
        // Actually json-server expects /weeklyPlan to be a collection. 
        // If we want to update one item, we need IDs.
        // Let's try to just write the whole file content if possible, but json-server is a REST API.
        // Strategy: We will modify db.json to have IDs for days, or we just PUT to /weeklyPlan if it allows replacing the collection.
        // json-server doesn't support PUT /weeklyPlan to replace the array usually.
        // It supports POST to add, or PUT /weeklyPlan/:id.

        // Let's refactor to use IDs for the days in db.json to make this robust.
        // But for now, let's try to update the specific day by finding its "id" if we assign one, 
        // or just use the index if json-server supported it (it doesn't).

        // REVISION: I will update the db.json to include IDs for each day (e.g. "id": "Sunday").
        // Then I can PUT /weeklyPlan/Sunday.

        this.http.put(`${this.apiUrl}/${day}`, updatedDay)
            .pipe(takeUntil(this.destroy$))
            .subscribe();
    }

    setDayType(day: string, type: 'WORKOUT' | 'REST') {
        const currentPlan = this.weeklyPlan();
        const dayIndex = currentPlan.findIndex(d => d.day === day);
        if (dayIndex === -1) return;

        const updatedDay: DayPlan = { ...currentPlan[dayIndex], type };

        const newPlan = [...currentPlan];
        newPlan[dayIndex] = updatedDay;

        this.weeklyPlan.set(newPlan);
        this.http.put(`${this.apiUrl}/${day}`, updatedDay)
            .pipe(takeUntil(this.destroy$))
            .subscribe();
    }
}
