import {
  Component,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute, Router, RouterLink } from "@angular/router";
import { AuthService } from "../../../core/services/auth.service";

@Component({
  selector: "app-auth-page",
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: "./auth-page.component.html",
  styleUrl: "./auth-page.component.scss",
})
export class AuthPageComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly mode = signal<"login" | "register">("login");
  readonly email = signal("");
  readonly password = signal("");
  readonly name = signal("");
  readonly busy = signal(false);
  readonly error = signal("");

  ngOnInit() {
    this.mode.set(this.route.snapshot.data["mode"] === "register" ? "register" : "login");
  }

  submit() {
    const email = this.email().trim();
    const password = this.password();
    const name = this.name().trim();
    if (!email || password.length < 8 || this.busy()) return;
    if (this.mode() === "register" && name.length < 2) return;

    this.busy.set(true);
    this.error.set("");
    const request =
      this.mode() === "register"
        ? this.auth.register(email, password, name)
        : this.auth.login(email, password);

    request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.password.set("");
        this.busy.set(false);
        void this.router.navigate(["/chat"]);
      },
      error: (error: { error?: { error?: string } }) => {
        this.error.set(error.error?.error || "Authentication failed.");
        this.busy.set(false);
      },
    });
  }

}
