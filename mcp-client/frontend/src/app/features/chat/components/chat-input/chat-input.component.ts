import { Component, EventEmitter, Output, input } from "@angular/core";
import { FormsModule } from "@angular/forms";

@Component({
  selector: "app-chat-input",
  standalone: true,
  imports: [FormsModule],
  templateUrl: "./chat-input.component.html",
  styleUrl: "./chat-input.component.scss",
})
export class ChatInputComponent {
  value = input("");
  busy = input(false);
  apiKeyPresent = input(false);
  @Output() valueChange = new EventEmitter<string>();
  @Output() send = new EventEmitter<void>();

  submit() {
    this.send.emit();
  }

  keydown(event: KeyboardEvent) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      this.send.emit();
    }
  }
}
