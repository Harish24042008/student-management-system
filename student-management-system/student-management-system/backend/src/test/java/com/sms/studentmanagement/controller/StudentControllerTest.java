package com.sms.studentmanagement.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sms.studentmanagement.exception.DuplicateResourceException;
import com.sms.studentmanagement.exception.ResourceNotFoundException;
import com.sms.studentmanagement.model.Student;
import com.sms.studentmanagement.service.StudentService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(StudentController.class)
class StudentControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private StudentService studentService;

    private Student sampleStudent() {
        Student s = new Student("Asha", "Rao", "asha.rao@example.com", "ECE001", "ECE", 2, "9876543210");
        s.setId(1L);
        return s;
    }

    @Test
    void createStudent_withValidData_returns201() throws Exception {
        Student input = sampleStudent();
        input.setId(null);
        when(studentService.createStudent(any(Student.class))).thenReturn(sampleStudent());

        mockMvc.perform(post("/api/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(input)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.email").value("asha.rao@example.com"));
    }

    @Test
    void createStudent_withMissingRequiredFields_returns400() throws Exception {
        Student invalid = new Student("", "", "not-an-email", "", "", null, "123");

        mockMvc.perform(post("/api/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalid)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Validation Failed"));
    }

    @Test
    void createStudent_withDuplicateEmail_returns409() throws Exception {
        Student input = sampleStudent();
        input.setId(null);
        when(studentService.createStudent(any(Student.class)))
                .thenThrow(new DuplicateResourceException("A student with email 'asha.rao@example.com' already exists"));

        mockMvc.perform(post("/api/students")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(input)))
                .andExpect(status().isConflict());
    }

    @Test
    void getAllStudents_returnsList() throws Exception {
        when(studentService.getAllStudents()).thenReturn(List.of(sampleStudent()));

        mockMvc.perform(get("/api/students"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].rollNumber").value("ECE001"));
    }

    @Test
    void getStudentById_whenExists_returnsStudent() throws Exception {
        when(studentService.getStudentById(1L)).thenReturn(sampleStudent());

        mockMvc.perform(get("/api/students/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.firstName").value("Asha"));
    }

    @Test
    void getStudentById_whenMissing_returns404() throws Exception {
        when(studentService.getStudentById(99L))
                .thenThrow(new ResourceNotFoundException("Student not found with id: 99"));

        mockMvc.perform(get("/api/students/99"))
                .andExpect(status().isNotFound());
    }

    @Test
    void updateStudent_withValidData_returns200() throws Exception {
        Student updated = sampleStudent();
        updated.setDepartment("EEE");
        when(studentService.updateStudent(eq(1L), any(Student.class))).thenReturn(updated);

        mockMvc.perform(put("/api/students/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updated)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.department").value("EEE"));
    }

    @Test
    void updateStudent_whenMissing_returns404() throws Exception {
        Student updated = sampleStudent();
        when(studentService.updateStudent(eq(99L), any(Student.class)))
                .thenThrow(new ResourceNotFoundException("Student not found with id: 99"));

        mockMvc.perform(put("/api/students/99")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updated)))
                .andExpect(status().isNotFound());
    }

    @Test
    void deleteStudent_whenExists_returns204() throws Exception {
        doNothing().when(studentService).deleteStudent(1L);

        mockMvc.perform(delete("/api/students/1"))
                .andExpect(status().isNoContent());
    }

    @Test
    void deleteStudent_whenMissing_returns404() throws Exception {
        doThrow(new ResourceNotFoundException("Student not found with id: 99"))
                .when(studentService).deleteStudent(99L);

        mockMvc.perform(delete("/api/students/99"))
                .andExpect(status().isNotFound());
    }
}
