data "archive_file" "audit" {
  type        = "zip"
  source_file = "${path.module}/audit.py"
  output_path = "${path.module}/audit.zip"
}
resource "aws_cloudwatch_log_group" "audit" {
  name              = "/aws/lambda/${aws_s3_bucket.site.id}"
  retention_in_days = 7
}
resource "aws_iam_role" "audit" {
  name = aws_s3_bucket.site.id
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "lambda.amazonaws.com" }
      Action    = "sts:AssumeRole"
    }]
  })
}
resource "aws_iam_role_policy" "logs" {
  name = "WriteOwnLogs"
  role = aws_iam_role.audit.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect   = "Allow"
      Action   = ["logs:CreateLogStream", "logs:PutLogEvents"]
      Resource = "${aws_cloudwatch_log_group.audit.arn}:*"
    }]
  })
}
resource "aws_lambda_function" "audit" {
  function_name    = aws_s3_bucket.site.id
  role             = aws_iam_role.audit.arn
  runtime          = "python3.12"
  handler          = "audit.handler"
  filename         = data.archive_file.audit.output_path
  source_code_hash = data.archive_file.audit.output_base64sha256
  depends_on       = [aws_iam_role_policy.logs]
}
resource "aws_lambda_permission" "s3" {
  statement_id   = "AllowPortfolioUploads"
  action         = "lambda:InvokeFunction"
  function_name  = aws_lambda_function.audit.function_name
  principal      = "s3.amazonaws.com"
  source_arn     = aws_s3_bucket.site.arn
  source_account = data.aws_caller_identity.current.account_id
}
resource "aws_s3_bucket_notification" "audit" {
  bucket = aws_s3_bucket.site.id
  lambda_function {
    lambda_function_arn = aws_lambda_function.audit.arn
    events              = ["s3:ObjectCreated:*"]
    filter_suffix       = "index.html"
  }
  depends_on = [aws_lambda_permission.s3]
}
