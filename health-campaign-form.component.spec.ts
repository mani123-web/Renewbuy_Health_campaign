import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HealthCampaignFormComponent } from './health-campaign-form.component';

describe('HealthCampaignFormComponent', () => {
  let component: HealthCampaignFormComponent;
  let fixture: ComponentFixture<HealthCampaignFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HealthCampaignFormComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(HealthCampaignFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
