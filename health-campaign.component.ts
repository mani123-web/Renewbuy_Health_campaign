import { Component} from '@angular/core';
import { HealthCampaignFormComponent } from '../health-campaign-form/health-campaign-form.component';
import { CommonModule } from '@angular/common';
import { HealthCampaignGetInstantQuoteFormComponent } from '../health-campaign-get-instant-quote-form/health-campaign-get-instant-quote-form.component';
@Component({
  selector: 'app-health-campaign',
  standalone: true,
  imports: [HealthCampaignFormComponent ,CommonModule,HealthCampaignGetInstantQuoteFormComponent],
  templateUrl: './health-campaign.component.html',
  styleUrl: './health-campaign.component.scss'
})

export class HealthCampaignComponent {
  selectedTab: 'basic' | 'elder' | 'global' = 'basic';

  selectTab(tab: 'Basic Plan' | 'Elder' | 'Global'): void {
    const map: any = {
      'Basic Plan': 'basic',
      'Elder': 'elder',
      'Global': 'global'
    };

    this.selectedTab = map[tab];
  }
  showInstantQuoteForm = false;
  formMode: 'quote' | 'buyNow' = 'quote';
  onGetInstantQuote(): void {
    this.formMode = 'quote';
    this.showInstantQuoteForm = true;
  }
  onBuyNow(): void {
    this.formMode = 'buyNow';
    this.showInstantQuoteForm = true;
  }
  

  onFormSubmit(formData: any): void {
    console.log('Instant Quote Form Submitted:', formData);
    
    this.sendToBackend(formData);
    
    alert('Thank you! Our health insurance expert will contact you shortly.');
  }

  onFormClose(): void {
    this.showInstantQuoteForm = false;
  }

  private sendToBackend(data: any): void {
    //  API integration here
    fetch('https://your-api.com/health-insurance-leads', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data)
    }).then(response => {
      console.log('Lead saved successfully:', response);
    }).catch(error => {
      console.error('Error saving lead:', error);
    });
  }
}
