import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-experiences',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './experiences.html',
  styleUrl: './experiences.css'
})
export class Experiences {}
