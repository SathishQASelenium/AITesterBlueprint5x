This agent is created with JIRA trigger of a new Issue is created along with a Label which is mentioned as "perform_rca"

Once it is created, the Agent will automatically fetch the JIRA content and process it along with information we might get from Github commits for a particular repository and the sentry.io which have log information.

Finally process and add the RCA comment for the JIRA as a comment.