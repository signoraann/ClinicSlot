package by.bsuir.clinicslot.report;

import static org.junit.jupiter.api.Assertions.assertTrue;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class CsvExportUtilTest {

    @Test
    void addsBomAndProtectsFormulaInjection() {
        byte[] bytes = CsvExportUtil.toCsvBytes(
                List.of("name", "value"),
                List.of(Map.of("name", "=CMD", "value", "+1"), Map.of("name", "ok", "value", "2")));
        String text = new String(bytes, StandardCharsets.UTF_8);
        assertTrue(bytes[0] == (byte) 0xEF);
        assertTrue(text.contains("'=CMD"));
        assertTrue(text.contains("'+1"));
    }
}
