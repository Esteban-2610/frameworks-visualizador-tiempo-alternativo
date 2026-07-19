import { Component, OnDestroy, OnInit } from '@angular/core';

interface UserAccount {
  email: string;
  password: string;
}

interface Visualizer {
  id: number;
  name: string;
  description: string;
}

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit, OnDestroy {
  authMode: 'login' | 'register' = 'login';
  email = '';
  password = '';
  currentUser = '';
  isAuthenticated = false;
  errorMessage = '';
  registeredUsers: UserAccount[] = [];

  visualizers: Visualizer[] = [
    { id: 1, name: 'Reloj Análogo Circular', description: 'Manecillas y arcos que muestran horas, minutos y segundos como el paso del tiempo.' },
    { id: 2, name: 'Reloj Digital', description: 'Un reloj digital que muestra horas, minutos y segundos con un estilo moderno.' },
    { id: 3, name: 'Ciclo del Sol', description: 'El sol se mueve en el horizonte y cambia su brillo con el paso del tiempo.' },
    { id: 4, name: 'Péndulo', description: 'Un péndulo que oscila según los segundos mientras el tiempo sigue en marcha.' },
    { id: 5, name: 'Vela en Consumo', description: 'Una vela que se consume con el tiempo; horas como cera, segundos como parpadeo de la llama.' },
    { id: 6, name: 'Barra de Día', description: 'Tres barras que se llenan en diferentes ritmos para horas, minutos y segundos.' },
    { id: 7, name: 'Espiral del Tiempo', description: 'Una espiral que avanza en capas de horas, minutos y segundos.' },
    { id: 8, name: 'Bloques Binarios', description: 'Horas, minutos y segundos representados como bloques encendidos y apagados.' },
    { id: 9, name: 'Órbitas del Tiempo', description: 'Pequeños cuerpos en órbita que marcan cada unidad de tiempo.' }
  ];

  selectedVisualizer = 1;
  currentTime = new Date();
  timeOffsetSeconds = 0;
  timerId: number | null = null;

  ngOnInit(): void {
    const savedUsers = localStorage.getItem('visualizador-tiempo-usuarios');
    if (savedUsers) {
      this.registeredUsers = JSON.parse(savedUsers) as UserAccount[];
    }
    this.timerId = window.setInterval(() => {
      this.currentTime = new Date();
    }, 100);
  }

  ngOnDestroy(): void {
    if (this.timerId !== null) {
      window.clearInterval(this.timerId);
    }
  }

  get displayTime(): Date {
    return new Date(this.currentTime.getTime() + this.timeOffsetSeconds * 1000);
  }

  get hours(): number {
    return this.displayTime.getHours();
  }

  get minutes(): number {
    return this.displayTime.getMinutes();
  }

  get seconds(): number {
    return this.displayTime.getSeconds();
  }

  get totalSeconds(): number {
    return this.hours * 3600 + this.minutes * 60 + this.seconds;
  }

  get normalizedHour(): number {
    return this.hours % 12;
  }

  get hourPercent(): number {
    return ((this.normalizedHour + this.minutes / 60) / 12) * 100;
  }

  get minutePercent(): number {
    return ((this.minutes + this.seconds / 60) / 60) * 100;
  }

  get secondPercent(): number {
    return (this.seconds / 60) * 100;
  }

  get hourRotation(): number {
    return (this.normalizedHour + this.minutes / 60) * 30;
  }

  get minuteRotation(): number {
    return (this.minutes + this.seconds / 60) * 6;
  }

  get secondRotation(): number {
    return this.seconds * 6;
  }

  get sunPosition(): number {
    return (this.displayTime.getHours() * 60 + this.minutes) / 1440 * 100;
  }

  get pendulumAngle(): number {
    const hourPhase = (this.hours % 12) / 12;
    const minutePhase = this.minutes / 60;
    return Math.sin((hourPhase + minutePhase) * Math.PI * 2) * 35;
  }

  get flameScale(): number {
    return 0.9 + Math.sin((this.seconds / 60) * Math.PI * 2) * 0.12;
  }

  get spiralProgress(): number {
    return (this.totalSeconds % 86400) / 86400;
  }

  get orbitSecondPosition(): number {
    return (this.seconds / 60) * 360;
  }

  get orbitMinutePosition(): number {
    return (this.minutes / 60) * 360;
  }

  get orbitHourPosition(): number {
    return (this.hours % 12) / 12 * 360;
  }

  get minuteBits(): number[] {
    return this.createBinaryArray(this.minutes, 6);
  }

  get hourBits(): number[] {
    return this.createBinaryArray(this.hours, 6);
  }

  get secondBits(): number[] {
    return this.createBinaryArray(this.seconds, 6);
  }

  private createBinaryArray(value: number, length: number): number[] {
    const binary = value.toString(2).padStart(length, '0');
    return Array.from(binary).map((bit) => Number(bit));
  }

  formatTwoDigits(value: number): string {
    return value.toString().padStart(2, '0');
  }

  formatDate(date: Date): string {
    return date.toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  get displayOffsetLabel(): string {
    const sign = this.timeOffsetSeconds >= 0 ? '+' : '-';
    const absSeconds = Math.abs(this.timeOffsetSeconds);
    const hours = Math.floor(absSeconds / 3600);
    const minutes = Math.floor((absSeconds % 3600) / 60);
    const seconds = absSeconds % 60;
    return `${sign}${this.formatTwoDigits(hours)}:${this.formatTwoDigits(minutes)}:${this.formatTwoDigits(seconds)}`;
  }

  updateOffset(value: string): void {
    this.timeOffsetSeconds = Number(value);
  }

  toggleAuthMode(): void {
    this.authMode = this.authMode === 'login' ? 'register' : 'login';
    this.errorMessage = '';
  }

  login(): void {
    this.errorMessage = '';
    const account = this.registeredUsers.find((user) => user.email === this.email);
    if (!account || account.password !== this.password) {
      this.errorMessage = 'Correo o contraseña inválidos.';
      return;
    }
    this.currentUser = account.email;
    this.isAuthenticated = true;
    this.clearForms();
  }

  register(): void {
    this.errorMessage = '';
    if (this.registeredUsers.some((user) => user.email === this.email)) {
      this.errorMessage = 'El correo ya está registrado.';
      return;
    }
    if (!this.email.includes('@') || this.password.length < 4) {
      this.errorMessage = 'Ingresa un correo válido y una contraseña de al menos 4 caracteres.';
      return;
    }
    this.registeredUsers.push({ email: this.email, password: this.password });
    localStorage.setItem('visualizador-tiempo-usuarios', JSON.stringify(this.registeredUsers));
    this.currentUser = this.email;
    this.isAuthenticated = true;
    this.clearForms();
  }

  logout(): void {
    this.isAuthenticated = false;
    this.currentUser = '';
    this.clearForms();
  }

  private clearForms(): void {
    this.email = '';
    this.password = '';
  }
}
