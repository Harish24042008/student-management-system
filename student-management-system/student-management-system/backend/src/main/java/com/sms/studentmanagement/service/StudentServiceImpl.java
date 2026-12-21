package com.sms.studentmanagement.service;

import com.sms.studentmanagement.exception.DuplicateResourceException;
import com.sms.studentmanagement.exception.ResourceNotFoundException;
import com.sms.studentmanagement.model.Student;
import com.sms.studentmanagement.repository.StudentRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class StudentServiceImpl implements StudentService {

    private final StudentRepository studentRepository;

    public StudentServiceImpl(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    @Override
    public Student createStudent(Student student) {
        studentRepository.findByEmail(student.getEmail()).ifPresent(s -> {
            throw new DuplicateResourceException("A student with email '" + student.getEmail() + "' already exists");
        });
        studentRepository.findByRollNumber(student.getRollNumber()).ifPresent(s -> {
            throw new DuplicateResourceException("A student with roll number '" + student.getRollNumber() + "' already exists");
        });
        return studentRepository.save(student);
    }

    @Override
    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    @Override
    public Student getStudentById(Long id) {
        return studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found with id: " + id));
    }

    @Override
    public Student updateStudent(Long id, Student updated) {
        Student existing = getStudentById(id);

        studentRepository.findByEmail(updated.getEmail())
                .filter(s -> !s.getId().equals(id))
                .ifPresent(s -> {
                    throw new DuplicateResourceException("A student with email '" + updated.getEmail() + "' already exists");
                });
        studentRepository.findByRollNumber(updated.getRollNumber())
                .filter(s -> !s.getId().equals(id))
                .ifPresent(s -> {
                    throw new DuplicateResourceException("A student with roll number '" + updated.getRollNumber() + "' already exists");
                });

        existing.setFirstName(updated.getFirstName());
        existing.setLastName(updated.getLastName());
        existing.setEmail(updated.getEmail());
        existing.setRollNumber(updated.getRollNumber());
        existing.setDepartment(updated.getDepartment());
        existing.setYearOfStudy(updated.getYearOfStudy());
        existing.setPhone(updated.getPhone());

        return studentRepository.save(existing);
    }

    @Override
    public void deleteStudent(Long id) {
        Student existing = getStudentById(id);
        studentRepository.delete(existing);
    }

    @Override
    public List<Student> searchStudents(String keyword) {
        return studentRepository.findByFirstNameContainingIgnoreCaseOrLastNameContainingIgnoreCase(keyword, keyword);
    }
}
