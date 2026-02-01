import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: 'fasting',
        loadComponent: () => import('./fasting/fasting.component').then(m => m.FastingComponent)
    },
    {
        path: 'workout',
        loadComponent: () => import('./workout/workout.component').then(m => m.WorkoutComponent)
    }
];
