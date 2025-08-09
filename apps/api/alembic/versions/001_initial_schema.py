"""Initial schema

Revision ID: 001
Revises: 
Create Date: 2024-12-20 20:47:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = '001'
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Create repositories table
    op.create_table('repositories',
        sa.Column('id', sa.BigInteger(), nullable=False),
        sa.Column('provider', sa.String(), nullable=False),
        sa.Column('external_id', sa.String(), nullable=False),
        sa.Column('name', sa.String(), nullable=False),
        sa.Column('default_branch', sa.String(), nullable=False),
        sa.Column('installed_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_repositories_id'), 'repositories', ['id'], unique=False)

    # Create scan_runs table
    op.create_table('scan_runs',
        sa.Column('id', sa.BigInteger(), nullable=False),
        sa.Column('repo_id', sa.BigInteger(), nullable=False),
        sa.Column('pr_number', sa.Integer(), nullable=False),
        sa.Column('commit_sha', sa.String(), nullable=False),
        sa.Column('mode', sa.String(), nullable=False),
        sa.Column('started_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
        sa.Column('finished_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('status', sa.String(), nullable=False),
        sa.Column('result', sa.String(), nullable=True),
        sa.Column('summary_risk', sa.Integer(), nullable=True),
        sa.Column('high_count', sa.Integer(), nullable=True),
        sa.Column('med_count', sa.Integer(), nullable=True),
        sa.Column('low_count', sa.Integer(), nullable=True),
        sa.Column('sarif_url', sa.String(), nullable=True),
        sa.ForeignKeyConstraint(['repo_id'], ['repositories.id'], ),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_scan_runs_id'), 'scan_runs', ['id'], unique=False)

    # Create policies table
    op.create_table('policies',
        sa.Column('id', sa.BigInteger(), nullable=False),
        sa.Column('org_id', sa.String(), nullable=False),
        sa.Column('min_severity_to_fail', sa.String(), nullable=False),
        sa.Column('require_formatting', sa.Boolean(), nullable=True),
        sa.Column('allow_autofix', sa.Boolean(), nullable=True),
        sa.Column('mode', sa.String(), nullable=False),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_policies_id'), 'policies', ['id'], unique=False)

    # Create findings table
    op.create_table('findings',
        sa.Column('id', sa.BigInteger(), nullable=False),
        sa.Column('run_id', sa.BigInteger(), nullable=False),
        sa.Column('tool', sa.String(), nullable=False),
        sa.Column('rule_id', sa.String(), nullable=True),
        sa.Column('file', sa.String(), nullable=True),
        sa.Column('start_line', sa.Integer(), nullable=True),
        sa.Column('end_line', sa.Integer(), nullable=True),
        sa.Column('severity', sa.String(), nullable=True),
        sa.Column('owasp_category', sa.String(), nullable=True),
        sa.Column('message', sa.Text(), nullable=True),
        sa.Column('sarif', sa.JSON(), nullable=True),
        sa.ForeignKeyConstraint(['run_id'], ['scan_runs.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_findings_id'), 'findings', ['id'], unique=False)

    # Create autofix_patches table
    op.create_table('autofix_patches',
        sa.Column('id', sa.BigInteger(), nullable=False),
        sa.Column('finding_id', sa.BigInteger(), nullable=False),
        sa.Column('unified_diff', sa.Text(), nullable=False),
        sa.Column('applied', sa.Boolean(), nullable=True),
        sa.Column('created_by_llm', sa.Boolean(), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
        sa.ForeignKeyConstraint(['finding_id'], ['findings.id'], ondelete='CASCADE'),
        sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_autofix_patches_id'), 'autofix_patches', ['id'], unique=False)


def downgrade() -> None:
    op.drop_index(op.f('ix_autofix_patches_id'), table_name='autofix_patches')
    op.drop_table('autofix_patches')
    op.drop_index(op.f('ix_findings_id'), table_name='findings')
    op.drop_table('findings')
    op.drop_index(op.f('ix_policies_id'), table_name='policies')
    op.drop_table('policies')
    op.drop_index(op.f('ix_scan_runs_id'), table_name='scan_runs')
    op.drop_table('scan_runs')
    op.drop_index(op.f('ix_repositories_id'), table_name='repositories')
    op.drop_table('repositories')
