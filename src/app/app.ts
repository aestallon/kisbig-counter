// elapsed-time.service.ts
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  Injectable,
  signal
} from '@angular/core';
import {DatePipe, DecimalPipe} from '@angular/common';

const KISBIG_DEAD = new Date('2025-07-25T15:00:00');
@Injectable({providedIn: 'root'})
export class ElapsedTimeService {
  private readonly currentTime = signal(Date.now());

  constructor() {
    this.startTimer();
  }

  private startTimer(): void {
    const updateTime = () => {
      this.currentTime.set(Date.now());
      setTimeout(updateTime, 1000);
    };
    updateTime();
  }

  readonly elapsedTime = computed(() => {
    const now = this.currentTime();
    const start = KISBIG_DEAD.getTime();
    const diff = now - start;

    return this.calculateTimeUnits(diff);
  });

  private calculateTimeUnits(milliseconds: number): {
    months: number;
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    totalMilliseconds: number;
  } {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    // Approximate months (30.44 days per month on average)
    const months = Math.floor(days / 30.44);
    const remainingDays = Math.floor(days % 30.44);
    const remainingHours = Math.floor(hours % 24);
    const remainingMinutes = Math.floor(minutes % 60);
    const remainingSeconds = Math.floor(seconds % 60);

    return {
      months,
      days: remainingDays,
      hours: remainingHours,
      minutes: remainingMinutes,
      seconds: remainingSeconds,
      totalMilliseconds: milliseconds
    };
  }

  getFormattedTime(): string {
    const time = this.elapsedTime();
    return `${time.months}m ${time.days}d ${time.hours}h ${time.minutes}m ${time.seconds}s`;
  }
}

@Component({
  selector: 'app-elapsed-time',
  standalone: true,
  imports: [DecimalPipe],
  template: `
    <div class="elapsed-time-container">
      <div class="time-display">
        @if (time().months > 0) {
          <div class="time-unit">
            <span class="value">{{ time().months }}</span>
            <span class="label">months</span>
          </div>
        }

        <div class="time-unit">
          <span class="value">{{ time().days }}</span>
          <span class="label">days</span>
        </div>

        <div class="time-unit">
          <span class="value">{{ time().hours | number:'2.0' }}</span>
          <span class="label">hours</span>
        </div>

        <div class="time-unit">
          <span class="value">{{ time().minutes | number:'2.0' }}</span>
          <span class="label">minutes</span>
        </div>

        <div class="time-unit">
          <span class="value">{{ time().seconds | number:'2.0' }}</span>
          <span class="label">seconds</span>
        </div>
      </div>

    </div>
  `,
  styles: [`
    .elapsed-time-container {
      text-align: center;
      padding: 2rem;
      font-family: 'Arial', sans-serif;
    }

    h2 {
      color: #333;
      margin-bottom: 2rem;
    }

    .time-display {
      display: flex;
      justify-content: center;
      gap: 2rem;
      margin-bottom: 2rem;
    }

    .time-unit {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 1.5rem 1rem;
      border-radius: 12px;
      min-width: 100px;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
    }

    .value {
      display: block;
      font-size: 2rem;
      font-weight: bold;
      margin-bottom: 0.5rem;
    }

    .label {
      display: block;
      font-size: 0.9rem;
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    @media (max-width: 768px) {
      .time-display {
        flex-wrap: wrap;
        gap: 1rem;
      }

      .time-unit {
        min-width: 80px;
        padding: 1rem 0.5rem;
      }

      .value {
        font-size: 1.5rem;
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ElapsedTimeComponent {
  private readonly elapsedTimeService = inject(ElapsedTimeService);

  readonly time = this.elapsedTimeService.elapsedTime;
  readonly formattedTime = this.elapsedTimeService.getFormattedTime.bind(this.elapsedTimeService);

  // Expose start date for template
  readonly startDate = KISBIG_DEAD;
}


@Component({
  selector: 'app-root',
  imports: [
    ElapsedTimeComponent
  ],
  template: `
    <header>
    </header>
    <main class="kisbig-counter-main">
      <h1 class="title">Kisbig has been dead for:</h1>
      <app-elapsed-time class="counter"></app-elapsed-time>
      <h3 class="prayer">We await thy resurrection.</h3>
    </main>
    <footer>

    </footer>
  `,
  styles: `
    .kisbig-counter-main {
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      flex: 1;
    }
  `,
})
export class App {
}
