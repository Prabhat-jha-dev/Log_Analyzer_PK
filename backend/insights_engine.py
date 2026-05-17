import re

class InsightsEngine:
    def __init__(self):
        self.rules = [
            {
                "keywords": ["database connection failed", "conn failed", "timeout", "db error"],
                "tags": ["Database Issue", "Critical"],
                "suggestions": [
                    "Check DB server status",
                    "Verify database credentials",
                    "Check network connectivity to the database server"
                ]
            },
            {
                "keywords": ["disk space low", "no space left on device"],
                "tags": ["Storage Issue", "Critical"],
                "suggestions": [
                    "Clean temporary files",
                    "Increase storage capacity",
                    "Check log rotation settings to prevent disk fill-up"
                ]
            },
            {
                "keywords": ["timeout occurred", "read timeout", "request timeout"],
                "tags": ["Network Issue", "Performance"],
                "suggestions": [
                    "Increase the timeout limit in application settings",
                    "Check network latency",
                    "Verify if the dependent service is under heavy load"
                ]
            },
            {
                "keywords": ["out of memory", "oom", "memory limit exceeded"],
                "tags": ["Memory Issue", "Critical"],
                "suggestions": [
                    "Check for memory leaks in the application",
                    "Increase allocated RAM / heap size",
                    "Restart the service to free up memory temporarily"
                ]
            },
            {
                "keywords": ["permission denied", "access denied", "unauthorized"],
                "tags": ["Security Issue", "Access"],
                "suggestions": [
                    "Verify file/directory permissions",
                    "Check user roles and access rights",
                    "Ensure correct authentication tokens are used"
                ]
            }
        ]
        
    def get_insights(self, message: str) -> dict:
        suggestions = set()
        tags = set()
        msg_lower = message.lower()
        
        for rule in self.rules:
            for keyword in rule["keywords"]:
                if keyword in msg_lower:
                    for suggestion in rule["suggestions"]:
                        suggestions.add(suggestion)
                    for tag in rule["tags"]:
                        tags.add(tag)
                        
        if 'error' in msg_lower and 'Critical' not in tags:
            tags.add("General Error")
            
        return {
            "suggestions": list(suggestions),
            "tags": list(tags)
        }

insights_engine = InsightsEngine()
