import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { Cage, CageService } from '../../services/cage.service';

@Component({
  selector: 'app-cage-list',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatTableModule
  ],
  templateUrl: './cage-list.component.html',
  styleUrls: ['./cage-list.component.css']
})
export class CageListComponent implements OnInit {
  cages: Cage[] = [];
  cageForm: FormGroup;
  editingCageId: number | null = null;

  constructor(private cageService: CageService, private fb: FormBuilder) {
    this.cageForm = this.fb.group({
      name: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadCages();
  }

  loadCages() {
    this.cages = this.cageService.getCages();
  }

  submit() {
    if (this.cageForm.invalid) return;

    const name = this.cageForm.value.name as string;

    if (this.editingCageId) {
      this.cageService.updateCage(this.editingCageId, name);
      this.editingCageId = null;
    } else {
      this.cageService.addCage(name);
    }

    this.cageForm.reset();
    this.loadCages();
  }

  edit(cage: Cage) {
    this.editingCageId = cage.id;
    this.cageForm.patchValue({ name: cage.name });
  }

  delete(id: number) {
    this.cageService.deleteCage(id);
    this.loadCages();
  }

  cancel() {
    this.editingCageId = null;
    this.cageForm.reset();
  }
}


