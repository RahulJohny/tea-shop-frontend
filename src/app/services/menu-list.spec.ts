import { TestBed } from '@angular/core/testing';

import { MenuList } from './menu-list';

describe('MenuList', () => {
  let service: MenuList;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MenuList);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
