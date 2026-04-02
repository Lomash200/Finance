package com.zorvyn.finance.service;

import com.zorvyn.finance.enums.TransactionType;
import com.zorvyn.finance.model.dto.response.DashboardSummaryResponse;
import com.zorvyn.finance.model.dto.response.TransactionResponse;
import com.zorvyn.finance.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final TransactionRepository transactionRepository;
    private final FinanceService financeService;

    public DashboardSummaryResponse getSummary() {
        BigDecimal totalIncome = transactionRepository.getTotalIncome();
        BigDecimal totalExpenses = transactionRepository.getTotalExpenses();
        BigDecimal netBalance = totalIncome.subtract(totalExpenses);
        long totalTransactions = transactionRepository.countActive();

        Map<String, BigDecimal> categoryTotals = getCategoryTotalsMap();

        List<TransactionResponse> recent = transactionRepository
                .findRecent(PageRequest.of(0, 10))
                .stream()
                .map(financeService::toResponse)
                .collect(Collectors.toList());

        return DashboardSummaryResponse.builder()
                .totalIncome(totalIncome)
                .totalExpenses(totalExpenses)
                .netBalance(netBalance)
                .totalTransactions(totalTransactions)
                .categoryTotals(categoryTotals)
                .recentTransactions(recent)
                .build();
    }

    public Map<String, BigDecimal> getCategoryTotalsMap() {
        List<Object[]> rows = transactionRepository.getCategoryTotals();
        Map<String, BigDecimal> result = new LinkedHashMap<>();
        for (Object[] row : rows) {
            result.put((String) row[0], (BigDecimal) row[1]);
        }
        return result;
    }

    public List<Map<String, Object>> getMonthlyTrends() {
        List<Object[]> rows = transactionRepository.getMonthlyTrends();
        List<Map<String, Object>> trends = new ArrayList<>();

        for (Object[] row : rows) {
            Map<String, Object> entry = new LinkedHashMap<>();
            entry.put("year", row[0]);
            entry.put("month", row[1]);
            entry.put("type", row[2].toString());
            entry.put("total", row[3]);
            trends.add(entry);
        }
        return trends;
    }

    public Map<String, Object> getInsights() {
        BigDecimal totalIncome = transactionRepository.getTotalIncome();
        BigDecimal totalExpenses = transactionRepository.getTotalExpenses();
        BigDecimal netBalance = totalIncome.subtract(totalExpenses);

        Map<String, Object> insights = new LinkedHashMap<>();
        insights.put("totalIncome", totalIncome);
        insights.put("totalExpenses", totalExpenses);
        insights.put("netBalance", netBalance);
        insights.put("savingsRate", totalIncome.compareTo(BigDecimal.ZERO) > 0
                ? netBalance.multiply(BigDecimal.valueOf(100)).divide(totalIncome, 2, java.math.RoundingMode.HALF_UP)
                : BigDecimal.ZERO);
        insights.put("categoryBreakdown", getCategoryTotalsMap());
        insights.put("monthlyTrends", getMonthlyTrends());
        return insights;
    }
}
