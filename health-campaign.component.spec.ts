import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HealthCampaignComponent } from './health-campaign.component';

describe('HealthCampaignComponent', () => {
  let component: HealthCampaignComponent;
  let fixture: ComponentFixture<HealthCampaignComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HealthCampaignComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(HealthCampaignComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
