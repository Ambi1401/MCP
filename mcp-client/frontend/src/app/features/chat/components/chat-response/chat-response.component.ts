import { Component, input } from "@angular/core";

@Component({
  selector: "app-chat-response",
  standalone: true,
  templateUrl: "./chat-response.component.html",
  styleUrl: "./chat-response.component.scss",
})
export class ChatResponseComponent {
  role = input.required<"user" | "assistant">();
  text = input.required<string>();
  time = input.required<string>();
  error = input(false);
}
