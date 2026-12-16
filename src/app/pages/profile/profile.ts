import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { BackButton } from '../../components/back-button/back-button';

type ProfileField = 'work' | 'uselessSkill' | 'birthDecade' | 'funFact'
  | 'dreamDestination' | 'pets' | 'school' | 'favoriteSong';

type ProfileAnswers = Record<ProfileField, string>;

const PROFILE_STORAGE_KEY = 'nestora_profile_details';
const AVATAR_STORAGE_KEY = 'nestora_profile_avatar';

const PROFILE_PROMPTS: { key: ProfileField; label: string; icon: string; placeholder: string }[] = [
  { key: 'work', label: 'My work', icon: '▣', placeholder: 'What do you do?' },
  { key: 'uselessSkill', label: 'My most useless skill', icon: '✦', placeholder: 'Add a skill' },
  { key: 'birthDecade', label: 'Decade I was born', icon: '◷', placeholder: 'Add a decade' },
  { key: 'funFact', label: 'My fun fact', icon: '💡', placeholder: 'Share something fun' },
  { key: 'dreamDestination', label: "Where I've always wanted to go", icon: '◎', placeholder: 'Add a destination' },
  { key: 'pets', label: 'Pets', icon: '♧', placeholder: 'Tell us about your pets' },
  { key: 'school', label: 'Where I went to school', icon: '◇', placeholder: 'Add a school' },
  { key: 'favoriteSong', label: 'My favorite song in high school', icon: '♫', placeholder: 'Add a song' },
];

const EMPTY_ANSWERS: ProfileAnswers = {
  work: '',
  uselessSkill: '',
  birthDecade: '',
  funFact: '',
  dreamDestination: '',
  pets: '',
  school: '',
  favoriteSong: '',
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readProfileAnswers(): ProfileAnswers {
  const saved = localStorage.getItem(PROFILE_STORAGE_KEY);
  if (!saved) return { ...EMPTY_ANSWERS };

  try {
    const parsed: unknown = JSON.parse(saved);
    if (!isRecord(parsed)) throw new Error('Saved profile details are not an object');
    return {
      work: typeof parsed['work'] === 'string' ? parsed['work'] : '',
      uselessSkill: typeof parsed['uselessSkill'] === 'string' ? parsed['uselessSkill'] : '',
      birthDecade: typeof parsed['birthDecade'] === 'string' ? parsed['birthDecade'] : '',
      funFact: typeof parsed['funFact'] === 'string' ? parsed['funFact'] : '',
      dreamDestination: typeof parsed['dreamDestination'] === 'string' ? parsed['dreamDestination'] : '',
      pets: typeof parsed['pets'] === 'string' ? parsed['pets'] : '',
      school: typeof parsed['school'] === 'string' ? parsed['school'] : '',
      favoriteSong: typeof parsed['favoriteSong'] === 'string' ? parsed['favoriteSong'] : '',
    };
  } catch (error) {
    console.error('Unable to load saved profile details', error);
    return { ...EMPTY_ANSWERS };
  }
}

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterLink, BackButton],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile {
  readonly auth = inject(AuthService);
  readonly prompts = PROFILE_PROMPTS;
  readonly section = signal<'about' | 'connections'>('about');
  readonly editing = signal(false);
  readonly answers = signal<ProfileAnswers>(readProfileAnswers());
  readonly avatarPreview = signal(localStorage.getItem(AVATAR_STORAGE_KEY) ?? '');
  readonly error = signal('');
  readonly savedMessage = signal('');
  readonly reviewsExpanded = signal(false);

  readonly name = computed(() => this.auth.user()?.name || 'Nestora member');
  readonly initials = computed(() => this.name().trim().split(/\s+/)
    .map(part => part.charAt(0))
    .slice(0, 2)
    .join('')
    .toUpperCase());
  readonly avatar = computed(() => this.avatarPreview() || this.auth.user()?.avatar || '');
  readonly role = computed(() => this.auth.user()?.isHost ? 'Host' : 'Guest');
  readonly completedPrompts = computed(() => this.prompts
    .filter(prompt => this.answers()[prompt.key].trim()));

  setAnswer(key: ProfileField, value: string): void {
    this.answers.update(current => ({ ...current, [key]: value }));
    this.savedMessage.set('');
  }

  selectAvatar(event: Event): void {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      this.error.set('Choose an image file to use as your profile photo.');
      input.value = '';
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      this.error.set('Choose an image smaller than 2 MB.');
      input.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        this.error.set('We could not load that image. Try another one.');
        return;
      }
      this.avatarPreview.set(reader.result);
      this.error.set('');
    };
    reader.onerror = () => this.error.set('We could not load that image. Try another one.');
    reader.readAsDataURL(file);
  }

  saveProfile(): void {
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(this.answers()));
      if (this.avatarPreview() && this.avatarPreview() !== this.auth.user()?.avatar) {
        localStorage.setItem(AVATAR_STORAGE_KEY, this.avatarPreview());
      }
      this.editing.set(false);
      this.error.set('');
      this.savedMessage.set('Your profile details were saved on this device.');
    } catch (error) {
      console.error('Unable to save profile details', error);
      this.error.set('We could not save your profile details. Please try again.');
    }
  }

  cancelEditing(): void {
    this.answers.set(readProfileAnswers());
    this.avatarPreview.set(localStorage.getItem(AVATAR_STORAGE_KEY) ?? '');
    this.error.set('');
    this.editing.set(false);
  }
}
