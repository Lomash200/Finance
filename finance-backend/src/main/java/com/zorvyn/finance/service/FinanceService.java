package com.zorvyn.finance.service;

import com.zorvyn.finance.enums.TransactionType;
import com.zorvyn.finance.exception.ResourceNotFoundException;
import com.zorvyn.finance.model.dto.request.TransactionRequest;
import com.zorvyn.finance.model.dto.response.TransactionResponse;
import com.zorvyn.finance.model.entity.Transaction;
import com.zorvyn.finance.model.entity.User;
import com.zorvyn.finance.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

@Service
@RequiredArgsConstructor
public class FinanceService {

    private final TransactionRepository transactionRepository;
    private final UserService userService;

    public Page<TransactionResponse> getAllTransactions(
            TransactionType type,
            String category,
            LocalDate from,
            LocalDate to,
            int page,
            int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("date").descending());
        return transactionRepository
                .findAllFiltered(type, category, from, to, pageable)
                .map(this::toResponse);
    }

    public TransactionResponse getById(Long id) {
        return toResponse(findActiveById(id));
    }

    public TransactionResponse create(TransactionRequest request) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User currentUser = userService.findByEmail(email);

        Transaction transaction = Transaction.builder()
                .amount(request.getAmount())
                .type(request.getType())
                .category(request.getCategory().trim())
                .date(request.getDate())
                .description(request.getDescription())
                .createdBy(currentUser)
                .deleted(false)
                .build();

        return toResponse(transactionRepository.save(transaction));
    }

    public TransactionResponse update(Long id, TransactionRequest request) {
        Transaction transaction = findActiveById(id);

        transaction.setAmount(request.getAmount());
        transaction.setType(request.getType());
        transaction.setCategory(request.getCategory().trim());
        transaction.setDate(request.getDate());
        transaction.setDescription(request.getDescription());

        return toResponse(transactionRepository.save(transaction));
    }

    public void delete(Long id) {
        Transaction transaction = findActiveById(id);
        transaction.setDeleted(true); // Soft delete
        transactionRepository.save(transaction);
    }

    private Transaction findActiveById(Long id) {
        return transactionRepository.findById(id)
                .filter(t -> !t.isDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found with id: " + id));
    }

    public TransactionResponse toResponse(Transaction t) {
        return TransactionResponse.builder()
                .id(t.getId())
                .amount(t.getAmount())
                .type(t.getType())
                .category(t.getCategory())
                .date(t.getDate())
                .description(t.getDescription())
                .createdBy(
                        t.getCreatedBy() != null ? t.getCreatedBy().getName() : "Unknown"
                )
                .createdAt(t.getCreatedAt())
                .build();
    }
}
