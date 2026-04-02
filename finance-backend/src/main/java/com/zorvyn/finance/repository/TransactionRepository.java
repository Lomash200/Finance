package com.zorvyn.finance.repository;

import com.zorvyn.finance.enums.TransactionType;
import com.zorvyn.finance.model.entity.Transaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    // Filtered listing with pagination (soft-delete aware)
    @Query(
            value = "SELECT t FROM Transaction t WHERE t.deleted = false " +
                    "AND (:type IS NULL OR t.type = :type) " +
                    "AND (:category IS NULL OR t.category = :category) " +
                    "AND (:from IS NULL OR t.date >= :from) " +
                    "AND (:to IS NULL OR t.date <= :to)",

            countQuery = "SELECT COUNT(t) FROM Transaction t WHERE t.deleted = false " +
                    "AND (:type IS NULL OR t.type = :type) " +
                    "AND (:category IS NULL OR t.category = :category) " +
                    "AND (:from IS NULL OR t.date >= :from) " +
                    "AND (:to IS NULL OR t.date <= :to)"
    )
    Page<Transaction> findAllFiltered(
            @Param("type") TransactionType type,
            @Param("category") String category,
            @Param("from") LocalDate from,
            @Param("to") LocalDate to,
            Pageable pageable
    );

    // Total income
    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t WHERE t.deleted = false AND t.type = 'INCOME'")
    BigDecimal getTotalIncome();

    // Total expenses
    @Query("SELECT COALESCE(SUM(t.amount), 0) FROM Transaction t WHERE t.deleted = false AND t.type = 'EXPENSE'")
    BigDecimal getTotalExpenses();

    // Category-wise totals
    @Query("SELECT t.category, SUM(t.amount) FROM Transaction t WHERE t.deleted = false GROUP BY t.category")
    List<Object[]> getCategoryTotals();

    // Recent transactions
    @Query("SELECT t FROM Transaction t WHERE t.deleted = false ORDER BY t.createdAt DESC")
    List<Transaction> findRecent(Pageable pageable);

    // Monthly trends - returns year, month, type, sum
    @Query(value = "SELECT EXTRACT(YEAR FROM t.date) AS year, " +
            "EXTRACT(MONTH FROM t.date) AS month, " +
            "t.type, SUM(t.amount) " +
            "FROM transactions t " +
            "WHERE t.deleted = false " +
            "GROUP BY year, month, t.type " +
            "ORDER BY year DESC, month DESC",
            nativeQuery = true)
    List<Object[]> getMonthlyTrends();

    // Count active transactions
    @Query("SELECT COUNT(t) FROM Transaction t WHERE t.deleted = false")
    long countActive();
}
