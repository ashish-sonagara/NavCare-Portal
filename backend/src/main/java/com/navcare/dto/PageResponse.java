package com.navcare.dto;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * What every paginated API returns inside "data".
 *   pageNo       - the current page (starts at 1)
 *   totalRecords - how many records exist in the DB for this query
 *   records      - the records on this page (at most pageSize)
 */
@Data
@AllArgsConstructor
@NoArgsConstructor
public class PageResponse<T> {
    private int pageNo;
    private long totalRecords;
    private List<T> records;
}
