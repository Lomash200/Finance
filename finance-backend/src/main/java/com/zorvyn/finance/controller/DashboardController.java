package com.zorvyn.finance.controller;

import com.zorvyn.finance.model.dto.response.ApiResponse;
import com.zorvyn.finance.model.dto.response.DashboardSummaryResponse;
import com.zorvyn.finance.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@Tag(name = "Dashboard", description = "Summary and analytics endpoints")
@SecurityRequirement(name = "Bearer Auth")
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/summary")
    @Operation(summary = "Get overall summary — income, expenses, net balance, recent transactions (ALL roles)")
    public ResponseEntity<ApiResponse<DashboardSummaryResponse>> getSummary() {
        return ResponseEntity.ok(ApiResponse.success("Summary retrieved", dashboardService.getSummary()));
    }

    @GetMapping("/category-totals")
    @Operation(summary = "Get category-wise totals (ALL roles)")
    public ResponseEntity<ApiResponse<Map<String, BigDecimal>>> getCategoryTotals() {
        return ResponseEntity.ok(
                ApiResponse.success("Category totals retrieved", dashboardService.getCategoryTotalsMap()));
    }

    @GetMapping("/trends")
    @PreAuthorize("hasAnyRole('ANALYST', 'ADMIN')")
    @Operation(summary = "Get monthly income/expense trends (ANALYST and ADMIN only)")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getMonthlyTrends() {
        return ResponseEntity.ok(
                ApiResponse.success("Monthly trends retrieved", dashboardService.getMonthlyTrends()));
    }

    @GetMapping("/insights")
    @PreAuthorize("hasAnyRole('ANALYST', 'ADMIN')")
    @Operation(summary = "Get advanced financial insights including savings rate (ANALYST and ADMIN only)")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getInsights() {
        return ResponseEntity.ok(
                ApiResponse.success("Insights retrieved", dashboardService.getInsights()));
    }
}
