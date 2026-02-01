import { Injectable, computed, signal } from '@angular/core';

@Injectable({
    providedIn: 'root'
})
export class FastingService {
    readonly startTime = signal<string>('20:00'); // Default 8 PM
    readonly fastingDuration = signal<number>(16); // Default 16 hours

    readonly endTime = computed(() => {
        const start = this.startTime();
        const duration = this.fastingDuration();

        if (!start) return '';

        const [hours, minutes] = start.split(':').map(Number);
        const startDate = new Date();
        startDate.setHours(hours, minutes, 0, 0);

        const endDate = new Date(startDate.getTime() + duration * 60 * 60 * 1000);

        return endDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
    });

    setStartTime(time: string) {
        this.startTime.set(time);
    }
}
