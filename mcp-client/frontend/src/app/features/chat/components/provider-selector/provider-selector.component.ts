import { Component, EventEmitter, Output, input } from "@angular/core";

@Component({
  selector: "app-provider-selector",
  standalone: true,
  templateUrl: "./provider-selector.component.html",
  styleUrl: "./provider-selector.component.scss",
})
export class ProviderSelectorComponent {
  value = input.required<"gemini" | "openai">();
  @Output() changed = new EventEmitter<"gemini" | "openai">();
}
