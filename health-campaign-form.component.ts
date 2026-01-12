import { Component, HostListener, Input } from "@angular/core";
import {
  FormGroup,
  FormBuilder,
  Validators,
  ReactiveFormsModule,
  FormsModule,
} from "@angular/forms";
import { ApiService } from "../../../utilis/service/api.service";
import { environment } from "../../../../environments/environment";
import { ApiConstants } from "../../../utilis/api.constant";
import { ActivatedRoute } from "@angular/router";
import { ToastService } from "../../../utilis/service/toast.service";
import { ShareService } from "../../../utilis/service/share.service";
import { ReCaptchaV3Service } from "ng-recaptcha";
import { CommonModule } from "@angular/common";
import { OtpVerificationComponent } from "../../../modal-components/otp-verification/otp-verification.component";
@Component({
  selector: "app-health-campaign-form",
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    OtpVerificationComponent,
  ],
  templateUrl: "./health-campaign-form.component.html",
  styleUrl: "./health-campaign-form.component.scss",
})
export class HealthCampaignFormComponent {
  isMobile: boolean = false;
  @HostListener("window:resize")
  onResize() {
    this.isMobile = window.innerWidth < 768; // mobile breakpoint
  }
  @Input() isAnimation: boolean = true;
  campaignForm!: FormGroup;
  // dob: string | null = null;
  mobileApp: any;
  isWait: boolean = false;
  isLoading: boolean = false;
  animationTrigger = true;
  utm_campaign: any = "";
  utm_medium: any = "";
  utm_source: any = "";
  // OTP modal state
  isOtpPopUpOpen: boolean = false;
  customerData: any = null;
  isCampaignFormSubmit: boolean = false;
  siteKey: string = environment.recaptcha.recaptchaSiteKey;
  checkboxChecked = false;
  recaptchaToken: any;
  isCampaignFormData: any = null;
  title: string = `<h1 class="page-title-life1 fw-normal">Compare & Buy <span class="text-nowrap fw-medium">Health Insurance Online</span></h1>`;
  subtitle: string = `<strong>Get Your Free Quote</strong>`;
  discount: string = ``;

  constructor(
    private fb: FormBuilder,
    private _apiService: ApiService,
    private route: ActivatedRoute,
    private toasterService: ToastService,
    private sharedService: ShareService,
    private recaptchaV3Service: ReCaptchaV3Service
  ) {}

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((param) => {
      this.utm_campaign = param.get("utm_campaign") || "";
      this.utm_medium = param?.get("utm_medium") || "";
      this.utm_source = param?.get("utm_source") || "";
      this.onResize();
    });

    this.createForm();
    this.sharedService.isOtpVerified?.subscribe((isOtpVerified) => {
      if (isOtpVerified) {
        this.isOtpPopUpOpen = false;
        this.isLoading = false;
      }
    });
  }

  createForm() {
    this.campaignForm = this.fb.group({
      full_name: [
        "",
        [
          Validators.required,
          Validators.minLength(3),
          Validators.pattern("^[a-zA-Z ]*$"),
        ],
      ],
      pincode: [
        "",
        [
          Validators.required,
          Validators.pattern(/^[1-9]\d{5}$/),
          Validators.maxLength(6),
          Validators.minLength(6),
        ],
      ],

      // dob: ["", [Validators.required, this.ageValidator]],
      email: [
        "",
        [
          Validators.required,
          Validators.pattern(
            new RegExp(
              "^[_a-zA-Z0-9.!#$%&*+/=?^_%+-<>|  ]+(.[_a-zA-Z0-9  ]+)@[a-zA-Z0-9-  ]+(.[a-zA-Z0-9-  ]+)(.[a-zA-Z  ]{2,4})$"
            )
          ),
        ],
      ],

      contactNumber: [
        "",
        [
          Validators.required,
          Validators.maxLength(10),
          Validators.minLength(10),
          Validators.pattern(new RegExp("^[6-9]{1}[0-9]{9}$")),
        ],
      ],
      agree_to_terms: [false, Validators.requiredTrue],
    });
  }

  /**
   * Custom validator to check age
   */
  ageValidator(control: any) {
    const birthDate = new Date(control.value);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDifference = today.getMonth() - birthDate.getMonth();
    if (
      monthDifference < 0 ||
      (monthDifference === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }
    if (age < 18 || age > 100) {
      return { ageInvalid: true };
    }
    return null;
  }

  onCheckboxClick() {
    this.checkboxChecked = !this.checkboxChecked;
    if (this.checkboxChecked) {
      this.checkboxChecked = true;
    } else {
      this.checkboxChecked = false;
      this.recaptchaToken = null;
    }
  }

  onSubmitcampaignForm(isValid: boolean) {
    if (!isValid) return;
    this.recaptchaV3Service
      .execute("importantAction")
      .subscribe((token: any) => {
        this.isWait = true;
        if (token) {
          if (environment?.production == false) {
            console.log("Captcha token submit:", token);
          }
          this.recaptchaToken = token;
          this.leadGeneration(isValid);
        }
      });
  }

  /**
   * Handler when OTP modal emits a close event
   */
  closeOtpModal(event: any) {
    this.isOtpPopUpOpen = false;
  }

  /**
   * Handler when OTP verification completes and lead is created
   */
  getVerifyOtpStatus(event: any) {
    this.isOtpPopUpOpen = false;
  }

  submitOnEntercampaignForm() {
    if (this.campaignForm.valid) {
      this.onSubmitcampaignForm(this.campaignForm.valid);
    }
  }

  restartAnimation() {
    this.animationTrigger = false;
    setTimeout(() => {
      this.animationTrigger = true;
    }, 5);
  }
  leadGeneration(openpopup: boolean) {
    let body = {
      lob: "health",
      data: {
        source: "WEBAFFILIATE",
        campaign: "D2C HEALTH",
        utm_medium: this.utm_medium,
        utm_source: this.utm_source,
        utm_campaign: this.utm_campaign,
        name: this.campaignForm.get("full_name")?.value,
        pincode: this.campaignForm.get("pincode")?.value,
        email: this.campaignForm.get("email")?.value,
        mobile_number: this.campaignForm.get("contactNumber")?.value,
        lob: "health",
      },
      medium: "customer",
      source: "WEBAFFILIATE",
      captcha_token: this.recaptchaToken,
    };
    this._apiService
      .getpostRequestWithKeys(`${ApiConstants.CAMPAIGN_LEAD}`, body)
      .subscribe(
        (response) => {
          if (response) {
            this.toasterService.toastError(
              response?.otp_response?.data?.message,
              "success"
            );
            this.isCampaignFormData = { ...body, ...response };
            this.isOtpPopUpOpen = openpopup;
            this.isWait = false;
            this.isLoading = false;
            // ✅ Simple tracking pixel call
            const trackingPixel = new Image();
            trackingPixel.src = environment.Image_pixel_url;
            trackingPixel.style.display = "none";
            document.body.appendChild(trackingPixel);
          }
        },
        (error: any) => {
          this.isLoading = false;
          this.isWait = false;
          this.toasterService.toastError(error?.error?.message, "error");
        }
      );
  }
}
