import { TestBed } from '@angular/core/testing';

import { JobDiscoveryService } from './job-discovery.service';

describe('JobDiscoveryService', () => {
  let service: JobDiscoveryService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(JobDiscoveryService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
