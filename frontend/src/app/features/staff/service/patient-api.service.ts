import { Injectable } from '@angular/core';
import { HttpParams } from '@angular/common/http';
import { APIService } from '../../../core/services/api.service';
import { PatientDTO } from '../model/patient.model';

@Injectable({ providedIn: 'root' })
export class PatientAPIService {

  constructor(private apiService: APIService) {}

  fetchPatientList(params: HttpParams) {
    return this.apiService.getParams('staff/patient/patientList', params)
  }

  getPatientById(patientID: number, staffID: number) {
    return this.apiService.getParams(`staff/patient/${patientID}`, new HttpParams().set('staffID', staffID))
  }

  /** Read-only lookup used by the family page (no staff session, so no staffID). */
  getPatientForFamily(patientID: number) {
    return this.apiService.get(`family/patient/${patientID}`)
  }

  addPatient(body: PatientDTO) {
    return this.apiService.post('staff/patient/addPatient', body)
  }

  updatePatient(patientID: number, body: PatientDTO) {
    return this.apiService.put(`staff/patient/${patientID}`, body)
  }

  deletePatient(patientID: number, staffID: number) {
    return this.apiService.deleteParams(`staff/patient/${patientID}`, new HttpParams().set('staffID', staffID))
  }
}
