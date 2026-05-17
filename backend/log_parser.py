import re
from collections import defaultdict
from insights_engine import insights_engine

class LogParser:
    def __init__(self):
        # Matches formats like: 
        # "2026-05-03 12:00:00 [ERROR] Some message"
        # "[ERROR] 2026-05-03 Some message"
        # "ERROR: Some message"
        self.pattern = re.compile(
            r'(?:(?P<timestamp>\d{4}-\d{2}-\d{2}[T\s]\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})?)\s+)?'
            r'(?:\[?(?P<severity>ERROR|WARNING|WARN|INFO|DEBUG|FATAL|TRACE)\]?:?\s+)?'
            r'(?P<message>.*)',
            re.IGNORECASE
        )

    def parse(self, log_content: str):
        lines = log_content.strip().split('\n')
        total_count = 0
        severity_counts = {"ERROR": 0, "WARNING": 0, "INFO": 0, "DEBUG": 0}
        message_freq = defaultdict(int)
        time_series = defaultdict(int)
        
        parsed_logs = []
        errors_with_insights = []

        for line in lines:
            line = line.strip()
            if not line:
                continue
                
            total_count += 1
            match = self.pattern.match(line)
            
            if match:
                timestamp = match.group('timestamp')
                severity = match.group('severity')
                message = match.group('message')
                
                if not severity:
                    # fallback to simple matching if regex misses due to format variations
                    if 'error' in line.lower(): severity = 'ERROR'
                    elif 'warn' in line.lower(): severity = 'WARNING'
                    elif 'info' in line.lower(): severity = 'INFO'
                    else: severity = 'INFO' # default
                else:
                    severity = severity.upper()
                    if severity == 'WARN': severity = 'WARNING'
                
                if not message:
                    message = line

                severity_counts[severity] = severity_counts.get(severity, 0) + 1
                
                # normalize message to group similar ones (strip numbers, etc., optionally)
                # For now just use exact match or basic strip
                clean_message = re.sub(r'\b\d+\b', '{num}', message.strip())
                message_freq[clean_message] += 1
                
                if timestamp:
                    # group by hour or just take the prefix
                    # simplified: take YYYY-MM-DD HH for hourly, or just YYYY-MM-DD
                    time_key = timestamp[:13] # YYYY-MM-DD HH
                    time_series[time_key] += 1
                    
                parsed_logs.append({
                    "timestamp": timestamp,
                    "severity": severity,
                    "message": message
                })
                
                if severity == "ERROR" or severity == "WARNING":
                    insights_data = insights_engine.get_insights(message)
                    if insights_data["suggestions"] or insights_data["tags"]:
                        # Find if we already have this error pattern
                        found = False
                        for item in errors_with_insights:
                            if item["message"] == clean_message:
                                item["count"] += 1
                                found = True
                                break
                        if not found:
                            errors_with_insights.append({
                                "message": clean_message,
                                "count": 1,
                                "insights": insights_data["suggestions"],
                                "tags": insights_data["tags"],
                                "severity": severity
                            })

        # Sort message frequency to get top 5
        top_messages = sorted([{"message": k, "count": v} for k, v in message_freq.items()], key=lambda x: x["count"], reverse=True)[:5]
        
        # Format time series
        time_series_formatted = [{"time": k, "count": v} for k, v in sorted(time_series.items())]

        # Calculate System Health Score
        error_weight = 5
        warning_weight = 2
        raw_score = 100 - (error_weight * severity_counts.get("ERROR", 0) + warning_weight * severity_counts.get("WARNING", 0))
        health_score = max(0, min(100, raw_score))

        return {
            "total_count": total_count,
            "severity_counts": severity_counts,
            "top_messages": top_messages,
            "time_series": time_series_formatted,
            "errors_with_insights": sorted(errors_with_insights, key=lambda x: x["count"], reverse=True),
            "health_score": health_score
        }

log_parser = LogParser()
