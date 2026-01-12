import { Component, Output, EventEmitter, OnInit, Input } from "@angular/core";
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from "@angular/forms";
import { CommonModule } from "@angular/common";
import { ApiService } from "../../../utilis/service/api.service";
import { ApiConstants } from "../../../utilis/api.constant";
import { ActivatedRoute } from "@angular/router";
import { ToastService } from "../../../utilis/service/toast.service";
import { ShareService } from "../../../utilis/service/share.service";
import { ReCaptchaV3Service } from "ng-recaptcha";
import { environment } from "../../../../environments/environment";
@Component({
  selector: "app-health-campaign-get-instant-quote-form",
  templateUrl: "./health-campaign-get-instant-quote-form.component.html",
  styleUrls: ["./health-campaign-get-instant-quote-form.component.scss"],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
})
export class HealthCampaignGetInstantQuoteFormComponent implements OnInit {
  @Input() formMode: "quote" | "buyNow" = "quote";
  @Output() formSubmit = new EventEmitter<any>();
  @Output() formClose = new EventEmitter<void>();
  siteKey: string = environment.recaptcha.recaptchaSiteKey;

  utm_campaign: any = "";
  utm_medium: any = "";
  utm_source: any = "";
  isquoteFormSubmit: boolean = false;
  isquoteFormData: any = null;
  checkboxChecked = false;
  recaptchaToken: any;
  todayDate = new Date().toISOString().split("T")[0];
  quoteForm!: FormGroup;
  isSubmitted = false;
  loading = false;
  showForm = true;
  constructor(
    private readonly fb: FormBuilder,
    private readonly _apiService: ApiService,
    private readonly route: ActivatedRoute,
    private readonly toasterService: ToastService,
    private readonly sharedService: ShareService,
    private recaptchaV3Service: ReCaptchaV3Service
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      this.utm_campaign = params["utm_campaign"] || "";
      this.utm_medium = params["utm_medium"] || "";
      this.utm_source = params["utm_source"] || "";
    });
    this.quoteForm = this.createForm();
  }
  createForm(): FormGroup {
    return this.fb.group({
      gender: ["male", Validators.required],
      fullName: [
        "",
        [
          Validators.required,
          Validators.minLength(3),
          Validators.pattern(/^[a-zA-Z ]+$/),
        ],
      ],
      email: ["", [Validators.required, Validators.email]],
      dateOfBirth: ["", Validators.required],
      mobileNumber: [
        "",
        [Validators.required, Validators.pattern(/^[6-9]\d{9}$/)],
      ],
      termsAccepted: [false, Validators.requiredTrue],
    });
  }

  onSubmit(): void {
    this.isSubmitted = true;

    if (this.quoteForm.valid) {
      this.loading = true;
      const age = this.getAge(this.quoteForm.get("dateOfBirth")?.value);
      if (age < 18 || age > 65) {
        this.toasterService.toastError(
          "Age must be between 18 and 65",
          "error"
        );
        this.loading = false;
        return;
      }

      // Execute reCAPTCHA V3 before submitting
      this.recaptchaV3Service.execute("importantAction").subscribe(
        (token: any) => {
          if (token) {
            if (environment?.production === false) {
              console.log("Captcha token submit:", token);
            }

            this.recaptchaToken = token;

            const formData = {
              ...this.quoteForm.value,
              submissionDate: new Date().toISOString(),
              campaign: "health-insurance-instant-quote",
              recaptchaToken: token, // include token for backend verification
            };

            console.log("Instant Quote Form Data:", formData);
            this.formSubmit.emit(formData);

            // API call
            this.leadGeneration();
          }
        },
        (error) => {
          console.error("reCAPTCHA error:", error);
          this.loading = false;
        }
      );
    }
  }

  onCheckboxClick() {
    this.checkboxChecked = !this.checkboxChecked;
    if (!this.checkboxChecked) {
      this.recaptchaToken = null;
    }
  }
  // Get age from date of birth

  getAge(dateOfBirth: string): number {
    if (!dateOfBirth) return 0;
    const birthDate = new Date(dateOfBirth);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }

    return age;
  }
  closeForm(): void {
    this.formClose.emit();
    this.showForm = false;
  }
  leadGeneration() {
    let body = {
      lob: "health",
      data: {
        source: "WEBAFFILIATE",
        campaign: "D2C HEALTH",
        utm_medium: this.utm_medium,
        utm_source: this.utm_source,
        utm_campaign: this.utm_campaign,
        name: this.quoteForm.get("fullName")?.value,
        gender: this.quoteForm.get("gender")?.value,
        email: this.quoteForm.get("email")?.value,
        mobile_number: this.quoteForm.get("mobileNumber")?.value,
        dob: this.quoteForm.get("dateOfBirth")?.value,
        lob: "health",
      },
      medium: "customer",
      source: "WEBAFFILIATE",
      captcha_token: this.recaptchaToken,
    };
    this._apiService
      .getpostRequestWithKeys(`${ApiConstants.CAMPAIGN_LEAD}`, body)
      .subscribe({
        next: (response) => {
          this.toasterService.toastError(
            response?.data?.message || "Request successful",
            "success"
          );
          this.loading = false;
        },
        error: (error) => {
          this.toasterService.toastError(
            error?.error?.message || "Something went wrong",
            "error"
          );
          this.loading = false;
        },
      });
  }
}
