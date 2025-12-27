import { useState } from 'react';
import { Plus, Edit, Trash2, Video, Shield, Settings, Database, Upload, BarChart, Users, Key } from 'lucide-react';
import { NavLink } from 'react-router';
import Navbar from '../components/Navbar';

function AdminPanel() {
    const adminOptions = [
        {
            id: 'create',
            title: 'Create Problem',
            description: 'Add A New Coding Problem To The Platform',
            icon: Plus,
            color: 'btn-success',
            bgColor: 'bg-success/10',
            iconColor: 'text-success',
            borderColor: 'border-success/20',
            route: '/admin/create'
        },
        {
            id: 'update',
            title: 'Update Problem',
            description: 'Edit Existing Problems And Their Details',
            icon: Edit,
            color: 'btn-warning',
            bgColor: 'bg-warning/10',
            iconColor: 'text-warning',
            borderColor: 'border-warning/20',
            route: '/admin/update'
        },
        {
            id: 'delete',
            title: 'Delete Problem',
            description: 'Remove Problems From The Platform',
            icon: Trash2,
            color: 'btn-error',
            bgColor: 'bg-error/10',
            iconColor: 'text-error',
            borderColor: 'border-error/20',
            route: '/admin/delete'
        },
        {
            id: 'video',
            title: 'Video Solutions',
            description: 'Upload And Delete Video Solutions For Problems',
            icon: Video,
            color: 'btn-primary',
            bgColor: 'bg-primary/10',
            iconColor: 'text-primary',
            borderColor: 'border-primary/20',
            route: '/admin/video'
        },
    ];

  return (
    <div>
        <Navbar />
        
        <div className="space-y-6 m-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold flex items-center gap-3">
                        <div className="p-3 rounded-xl bg-linear-to-br from-primary/20 to-secondary/20">
                            <Settings className="w-8 h-8 text-primary" />
                        </div>
                        Admin Dashboard
                    </h1>
                    <p className="text-base-content/70 mt-2">
                        Manage all aspects of the coding platform. Choose an option below to get started.
                    </p>
                </div>
                
                <div className="flex items-center gap-2">
                    <div className="badge badge-lg badge-primary gap-1">
                        <Shield className="w-4 h-4" />
                        Admin Access
                    </div>
                    <div className="badge badge-lg badge-outline gap-1">
                        <Key className="w-4 h-4" />
                        {adminOptions.length} Modules
                    </div>
                </div>
            </div>

            {/* Welcome Banner */}
            <div className="card bg-linear-to-r from-primary/10 to-secondary/10 border border-primary/20">
                <div className="card-body py-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                                <Shield className="w-6 h-6 text-primary" />
                            </div>
                            <div>
                                <div className="font-bold">Welcome to Admin Panel</div>
                                <div className="text-sm text-base-content/70">
                                    You have full administrative privileges to manage problems, users, and platform content.
                                </div>
                            </div>
                        </div>
                        <div className="text-sm">
                            <div className="font-semibold">Quick Actions:</div>
                            <div className="flex flex-wrap gap-2 mt-1">
                                <NavLink to="/admin/create" className="badge badge-primary badge-sm">Create Problem</NavLink>
                                <NavLink to="/admin/delete" className="badge badge-error badge-sm">Delete Problem</NavLink>
                                <NavLink to="/admin/video" className="badge badge-info badge-sm">Upload Video</NavLink>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Admin Options Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {adminOptions.map((option, index) => {
                    const IconComponent = option.icon;
                    return (
                        <NavLink 
                            key={option.id}
                            to={option.route}
                            className="group"
                        >
                            <div className="card bg-base-100 shadow-lg border border-base-300 hover:border-primary/40 transition-all duration-300 transform hover:-translate-y-1 h-full">
                                <div className="card-body p-6">
                                    {/* Icon and Badge */}
                                    <div className="flex items-start justify-between mb-4">
                                        <div className={`p-3 rounded-xl ${option.bgColor} ${option.borderColor} border`}>
                                            <IconComponent className={`w-6 h-6 ${option.iconColor}`} />
                                        </div>
                                        <div className="badge badge-outline badge-sm font-mono">
                                            #{String(index + 1).padStart(2, '0')}
                                        </div>
                                    </div>
                                    
                                    {/* Title */}
                                    <h2 className="card-title text-xl mb-2 group-hover:text-primary transition-colors">
                                        {option.title}
                                    </h2>
                                    
                                    {/* Description */}
                                    <p className="text-base-content/70 mb-6 text-sm">
                                        {option.description}
                                    </p>
                                    
                                    {/* Action Button */}
                                    <div className="card-actions mt-auto">
                                        <button className={`btn ${option.color} btn-block btn-sm gap-2`}>
                                            <IconComponent className="w-4 h-4" />
                                            Access {option.title}
                                        </button>
                                    </div>
                                    
                                    {/* Hover Indicator */}
                                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-linear-to-r from-transparent via-primary/0 to-transparent group-hover:via-primary/50 transition-all duration-300"></div>
                                </div>
                            </div>
                        </NavLink>
                    );
                })}
            </div>

            {/* Stats Section */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-8">
                <div className="stat bg-base-200 rounded-lg">
                    <div className="stat-figure text-primary">
                        <Database className="w-6 h-6" />
                    </div>
                    <div className="stat-title">Total Modules</div>
                    <div className="stat-value text-2xl">{adminOptions.length}</div>
                    <div className="stat-desc">Available for management</div>
                </div>
                
                <div className="stat bg-base-200 rounded-lg">
                    <div className="stat-figure text-success">
                        <Plus className="w-6 h-6" />
                    </div>
                    <div className="stat-title">Create Operations</div>
                    <div className="stat-value text-2xl">2</div>
                    <div className="stat-desc">Problem & Video creation</div>
                </div>
                
                <div className="stat bg-base-200 rounded-lg">
                    <div className="stat-figure text-warning">
                        <Edit className="w-6 h-6" />
                    </div>
                    <div className="stat-title">Update Operations</div>
                    <div className="stat-value text-2xl">1</div>
                    <div className="stat-desc">Problem editing</div>
                </div>
                
                <div className="stat bg-base-200 rounded-lg">
                    <div className="stat-figure text-error">
                        <Trash2 className="w-6 h-6" />
                    </div>
                    <div className="stat-title">Delete Operations</div>
                    <div className="stat-value text-2xl">2</div>
                    <div className="stat-desc">Problem & Video deletion</div>
                </div>
            </div>

            {/* Quick Tips */}
            <div className="card bg-base-200 border border-base-300">
                <div className="card-body p-4">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <Settings className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                            <div className="font-semibold">Admin Tips</div>
                            <div className="text-sm text-base-content/70">
                                • Always verify changes before saving • Use bulk operations for efficiency • 
                                Regular backups recommended • Review user activity logs periodically
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
  );
}

export default AdminPanel;