use rusqlite::{functions::FunctionFlags, Connection, Result};
use serde::{Deserialize, Serialize};

#[derive(Debug, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PageRequest {
    pub page: i64,
    pub page_size: i64,
    #[serde(default)]
    pub search: String,
}

#[derive(Debug, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Page<T> {
    pub items: Vec<T>,
    pub total: i64,
    pub page: i64,
    pub page_size: i64,
}

impl PageRequest {
    pub fn validate(&self) -> Result<()> {
        if self.page < 1 || ![10, 25, 50].contains(&self.page_size) {
            return Err(rusqlite::Error::InvalidQuery);
        }
        Ok(())
    }

    pub fn resolve_page(&self, total: i64) -> i64 {
        self.page
            .min(((total + self.page_size - 1) / self.page_size).max(1))
    }
}

// SQLite's built-in LOWER only folds ASCII. Keep the existing Unicode name search.
pub fn register_search(conn: &Connection) -> Result<()> {
    conn.create_scalar_function(
        "search_contains",
        2,
        FunctionFlags::SQLITE_UTF8 | FunctionFlags::SQLITE_DETERMINISTIC,
        |ctx| {
            let value: String = ctx.get(0)?;
            let search: String = ctx.get(1)?;
            Ok(value.to_lowercase().contains(&search.to_lowercase()))
        },
    )
}

#[cfg(test)]
mod tests;
