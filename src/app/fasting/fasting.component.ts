import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FastingService } from './fasting.service';

@Component({
    selector: 'app-fasting',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './fasting.component.html',
    styleUrl: './fasting.component.scss'
})
export class FastingComponent {
    private fastingService = inject(FastingService);

    startTime = this.fastingService.startTime;
    endTime = this.fastingService.endTime;
    duration = this.fastingService.fastingDuration;

    onStartTimeChange(time: string) {
        this.fastingService.setStartTime(time);
    }
}
